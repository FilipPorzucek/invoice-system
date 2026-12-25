package pl.cdv.api.dto;

import lombok.Data;

@Data
public class ChangePasswordRequest {
    private String newPassword;
}
