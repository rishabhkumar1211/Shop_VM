<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model;

use Loom\ShopVM\Api\Data\UserInterface;
use Loom\ShopVM\Model\ResourceModel\User as UserResource;
use Magento\Framework\Model\AbstractModel;

class User extends AbstractModel implements UserInterface
{
    /**
     * @var string
     */
    protected $_eventPrefix = 'loom_shopvm_user';

    /**
     * @inheritdoc
     */
    protected function _construct()
    {
        $this->_init(UserResource::class);
    }

    public function getName(): ?string
    {
        return $this->getData(self::NAME);
    }

    public function setName(string $name): UserInterface
    {
        return $this->setData(self::NAME, $name);
    }

    public function getRole(): ?string
    {
        return $this->getData(self::ROLE);
    }

    public function setRole(?string $role): UserInterface
    {
        return $this->setData(self::ROLE, $role);
    }

    public function getEmail(): ?string
    {
        return $this->getData(self::EMAIL);
    }

    public function setEmail(string $email): UserInterface
    {
        return $this->setData(self::EMAIL, $email);
    }

    public function getPassword(): ?string
    {
        return $this->getData(self::PASSWORD);
    }

    public function setPassword(?string $passwordHash): UserInterface
    {
        return $this->setData(self::PASSWORD, $passwordHash);
    }

    public function getMobileNumber(): ?string
    {
        return $this->getData(self::MOBILE_NUMBER);
    }

    public function setMobileNumber(?string $mobileNumber): UserInterface
    {
        return $this->setData(self::MOBILE_NUMBER, $mobileNumber);
    }

    public function getOtp(): ?string
    {
        return $this->getData(self::OTP);
    }

    public function setOtp(?string $otpHash): UserInterface
    {
        return $this->setData(self::OTP, $otpHash);
    }

    public function getOtpCreatedAt(): ?string
    {
        return $this->getData(self::OTP_CREATED_AT);
    }

    public function setOtpCreatedAt(?string $createdAt): UserInterface
    {
        return $this->setData(self::OTP_CREATED_AT, $createdAt);
    }

    public function getOtpExpiresAt(): ?string
    {
        return $this->getData(self::OTP_EXPIRES_AT);
    }

    public function setOtpExpiresAt(?string $expiresAt): UserInterface
    {
        return $this->setData(self::OTP_EXPIRES_AT, $expiresAt);
    }

    public function getCreatedAt(): ?string
    {
        return $this->getData(self::CREATED_AT);
    }

    public function getUpdatedAt(): ?string
    {
        return $this->getData(self::UPDATED_AT);
    }
}
