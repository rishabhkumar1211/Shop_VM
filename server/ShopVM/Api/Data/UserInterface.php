<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Api\Data;

/**
 * Shop VM app user (table: loom_shopvm_user)
 */
interface UserInterface
{
    public const TABLE = 'loom_shopvm_user';

    public const ENTITY_ID = 'entity_id';
    public const NAME = 'name';
    public const ROLE = 'role';
    public const EMAIL = 'email';
    public const PASSWORD = 'password';
    public const MOBILE_NUMBER = 'mobile_number';
    public const OTP = 'otp';
    public const OTP_CREATED_AT = 'otp_created_at';
    public const OTP_EXPIRES_AT = 'otp_expires_at';
    public const CREATED_AT = 'created_at';
    public const UPDATED_AT = 'updated_at';

    /**
     * @return int|null
     */
    public function getId();

    /**
     * @param int $id
     * @return $this
     */
    public function setId($id);

    /**
     * @return string|null
     */
    public function getName(): ?string;

    /**
     * @param string $name
     * @return $this
     */
    public function setName(string $name): UserInterface;

    /**
     * @return string|null
     */
    public function getRole(): ?string;

    /**
     * @param string|null $role
     * @return $this
     */
    public function setRole(?string $role): UserInterface;

    /**
     * @return string|null
     */
    public function getEmail(): ?string;

    /**
     * @param string $email
     * @return $this
     */
    public function setEmail(string $email): UserInterface;

    /**
     * Password hash
     *
     * @return string|null
     */
    public function getPassword(): ?string;

    /**
     * Set password hash (never a plain-text password)
     *
     * @param string|null $passwordHash
     * @return $this
     */
    public function setPassword(?string $passwordHash): UserInterface;

    /**
     * @return string|null
     */
    public function getMobileNumber(): ?string;

    /**
     * @param string|null $mobileNumber
     * @return $this
     */
    public function setMobileNumber(?string $mobileNumber): UserInterface;

    /**
     * OTP hash
     *
     * @return string|null
     */
    public function getOtp(): ?string;

    /**
     * Set OTP hash (never a plain-text OTP)
     *
     * @param string|null $otpHash
     * @return $this
     */
    public function setOtp(?string $otpHash): UserInterface;

    /**
     * @return string|null
     */
    public function getOtpCreatedAt(): ?string;

    /**
     * @param string|null $createdAt
     * @return $this
     */
    public function setOtpCreatedAt(?string $createdAt): UserInterface;

    /**
     * @return string|null
     */
    public function getOtpExpiresAt(): ?string;

    /**
     * @param string|null $expiresAt
     * @return $this
     */
    public function setOtpExpiresAt(?string $expiresAt): UserInterface;

    /**
     * @return string|null
     */
    public function getCreatedAt(): ?string;

    /**
     * @return string|null
     */
    public function getUpdatedAt(): ?string;
}
