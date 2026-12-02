
package com.shopkart.auth;

import com.shopkart.security.JwtService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

 private final UserRepository users;
 private final JwtService jwtService;
 private final PasswordEncoder encoder = new BCryptPasswordEncoder();

 public AuthController(UserRepository users, JwtService jwtService) {
  this.users = users;
  this.jwtService = jwtService;
 }

 public record RegisterRequest(
         @NotBlank @Size(min = 2, max = 100) String name,
         @NotBlank @Email @Size(max = 160) String email,
         @NotBlank @Size(min = 6, max = 72) String password,
         @NotBlank @Size(min = 6, max = 72) String confirmPassword
 ) {}

 public record LoginRequest(
         @NotBlank @Email String email,
         @NotBlank String password
 ) {}

 public record AuthResponse(
         String token,
         Long id,
         String name,
         String email,
         String role,
         String message
 ) {}

 // DIRECT REGISTRATION - NO OTP
 @PostMapping("/register")
 @Transactional
 public ResponseEntity<?> register(
         @Valid @RequestBody RegisterRequest request) {

  String email = normalizeEmail(request.email());

  if (!request.password().equals(request.confirmPassword())) {
   return ResponseEntity.badRequest().body(
           Map.of("message", "Password and Confirm Password do not match.")
   );
  }

  if (users.existsByEmailIgnoreCase(email)) {
   return ResponseEntity.status(HttpStatus.CONFLICT).body(
           Map.of("message", "This email is already registered.")
   );
  }

  AppUser user = new AppUser();
  user.setName(request.name().trim());
  user.setEmail(email);
  user.setPasswordHash(encoder.encode(request.password()));
  user.setRole("USER");

  AppUser savedUser = users.save(user);

  return ResponseEntity.status(HttpStatus.CREATED).body(
          response(savedUser, "Account created successfully.")
  );
 }

 // LOGIN - EMAIL + PASSWORD
 @PostMapping("/login")
 public ResponseEntity<?> login(
         @Valid @RequestBody LoginRequest request) {

  String email = normalizeEmail(request.email());

  AppUser user = users.findByEmailIgnoreCase(email).orElse(null);

  if (user == null ||
          !encoder.matches(request.password(), user.getPasswordHash())) {

   return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
           Map.of("message", "Invalid email or password.")
   );
  }

  return ResponseEntity.ok(response(user, "Login successful."));
 }

 private String normalizeEmail(String email) {
  return email.trim().toLowerCase(Locale.ROOT);
 }

 private AuthResponse response(AppUser user, String message) {
  String token = jwtService.generateToken(
          user.getEmail(),
          user.getRole()
  );

  return new AuthResponse(
          token,
          user.getId(),
          user.getName(),
          user.getEmail(),
          user.getRole(),
          message
  );
 }
}
