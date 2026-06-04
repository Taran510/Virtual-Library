package com.library.service;

import com.library.entity.ActivityLog;
import com.library.entity.Role;
import com.library.entity.User;
import com.library.repository.ActivityLogRepository;
import com.library.repository.RoleRepository;
import com.library.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private ActivityLogRepository activityLogRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private EmailService emailService;

    public User registerUser(User user, Set<String> strRoles) {
        if (userRepository.existsByUsername(user.getUsername())) {
            throw new RuntimeException("Error: Username is already taken!");
        }

        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Error: Email is already in use!");
        }

        // Encode password
        user.setPassword(encoder.encode(user.getPassword()));

        // Assign Roles
        Set<Role> roles = new HashSet<>();
        if (strRoles == null || strRoles.isEmpty()) {
            Role userRole = roleRepository.findByName("ROLE_STUDENT")
                    .orElseThrow(() -> new RuntimeException("Error: Role ROLE_STUDENT is not found."));
            roles.add(userRole);
        } else {
            strRoles.forEach(role -> {
                switch (role.toLowerCase()) {
                    case "admin":
                    case "role_super_admin":
                        Role adminRole = roleRepository.findByName("ROLE_SUPER_ADMIN")
                                .orElseThrow(() -> new RuntimeException("Error: Role ROLE_SUPER_ADMIN is not found."));
                        roles.add(adminRole);
                        break;
                    case "librarian":
                    case "role_librarian":
                        Role libRole = roleRepository.findByName("ROLE_LIBRARIAN")
                                .orElseThrow(() -> new RuntimeException("Error: Role ROLE_LIBRARIAN is not found."));
                        roles.add(libRole);
                        break;
                    default:
                        Role studentRole = roleRepository.findByName("ROLE_STUDENT")
                                .orElseThrow(() -> new RuntimeException("Error: Role ROLE_STUDENT is not found."));
                        roles.add(studentRole);
                }
            });
        }

        user.setRoles(roles);
        user.setEnabled(true);
        user.setEmailVerified(false);
        user.setVerificationToken(UUID.randomUUID().toString());

        User savedUser = userRepository.save(user);

        // Send verification email
        String verifyUrl = "http://localhost:8080/api/auth/verify?token=" + savedUser.getVerificationToken();
        emailService.sendEmail(
                savedUser.getEmail(),
                "Verify Your Library Account",
                "Hello " + savedUser.getFirstName() + ",\n\nPlease verify your account by clicking: " + verifyUrl
        );

        logActivity(savedUser.getId(), "USER_REGISTER", "Registered username: " + savedUser.getUsername(), "0.0.0.0");

        return savedUser;
    }

    public boolean verifyEmail(String token) {
        Optional<User> userOpt = userRepository.findByVerificationToken(token);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setEmailVerified(true);
            user.setVerificationToken(null);
            userRepository.save(user);
            logActivity(user.getId(), "EMAIL_VERIFY", "Email verification complete.", "0.0.0.0");
            return true;
        }
        return false;
    }

    public boolean forgotPassword(String email) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setResetPasswordToken(UUID.randomUUID().toString());
            userRepository.save(user);

            String resetUrl = "http://localhost:5173/reset-password?token=" + user.getResetPasswordToken();
            emailService.sendEmail(
                    user.getEmail(),
                    "Reset Your Password",
                    "Hello " + user.getFirstName() + ",\n\nPlease reset your password by clicking: " + resetUrl
            );
            return true;
        }
        return false;
    }

    public boolean resetPassword(String token, String newPassword) {
        Optional<User> userOpt = userRepository.findByResetPasswordToken(token);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setPassword(encoder.encode(newPassword));
            user.setResetPasswordToken(null);
            userRepository.save(user);
            logActivity(user.getId(), "PASSWORD_RESET", "Password reset successfully via token.", "0.0.0.0");
            return true;
        }
        return false;
    }

    public User updateProfile(String userId, String firstName, String lastName) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setFirstName(firstName);
        user.setLastName(lastName);
        User saved = userRepository.save(user);
        logActivity(userId, "PROFILE_UPDATE", "Updated profile details.", "0.0.0.0");
        return saved;
    }

    public void changePassword(String userId, String oldPassword, String newPassword) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!encoder.matches(oldPassword, user.getPassword())) {
            throw new RuntimeException("Invalid current password");
        }

        user.setPassword(encoder.encode(newPassword));
        userRepository.save(user);
        logActivity(userId, "PASSWORD_CHANGE", "Changed account password.", "0.0.0.0");
    }

    public void logActivity(String userId, String action, String details, String ipAddress) {
        User user = userId != null ? userRepository.findById(userId).orElse(null) : null;
        ActivityLog log = ActivityLog.builder()
                .user(user)
                .action(action)
                .details(details)
                .ipAddress(ipAddress)
                .build();
        activityLogRepository.save(log);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> getUserById(String id) {
        return userRepository.findById(id);
    }

    public User updateUserRoles(String id, Set<String> strRoles) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Set<Role> roles = new HashSet<>();
        strRoles.forEach(role -> {
            switch (role.toUpperCase()) {
                case "ROLE_SUPER_ADMIN":
                    Role adminRole = roleRepository.findByName("ROLE_SUPER_ADMIN").orElse(null);
                    if (adminRole != null) roles.add(adminRole);
                    break;
                case "ROLE_LIBRARIAN":
                    Role libRole = roleRepository.findByName("ROLE_LIBRARIAN").orElse(null);
                    if (libRole != null) roles.add(libRole);
                    break;
                default:
                    Role studentRole = roleRepository.findByName("ROLE_STUDENT").orElse(null);
                    if (studentRole != null) roles.add(studentRole);
            }
        });

        user.setRoles(roles);
        User updated = userRepository.save(user);
        logActivity(null, "ADMIN_USER_ROLE_UPDATE", "Updated roles for user ID " + id, "127.0.0.1");
        return updated;
    }

    public void deleteUser(String id) {
        userRepository.deleteById(id);
        logActivity(null, "ADMIN_USER_DELETE", "Deleted user ID " + id, "127.0.0.1");
    }

    public List<ActivityLog> getSecurityLogs() {
        return activityLogRepository.findAllByOrderByCreatedAtDesc();
    }

    public User updateAvatar(String userId, String profilePicturePath) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setProfilePicturePath(profilePicturePath);
        User saved = userRepository.save(user);
        logActivity(userId, "PROFILE_AVATAR_UPDATE", "Updated profile photo.", "0.0.0.0");
        return saved;
    }
}
