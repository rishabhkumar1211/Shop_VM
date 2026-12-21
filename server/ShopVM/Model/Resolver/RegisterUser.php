<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model\Resolver;

use Loom\ShopVM\Api\Data\UserInterface;
use Loom\ShopVM\Api\Data\UserInterfaceFactory;
use Loom\ShopVM\Api\UserRepositoryInterface;
use Magento\Framework\Encryption\EncryptorInterface;
use Magento\Framework\Exception\AlreadyExistsException;
use Magento\Framework\Exception\NoSuchEntityException;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Exception\GraphQlAlreadyExistsException;
use Magento\Framework\GraphQl\Exception\GraphQlInputException;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;

/**
 * Mutation shopVmRegisterUser
 */
class RegisterUser implements ResolverInterface
{
    /** Matches the app's client-side rule (AuthPage.jsx) */
    private const PASSWORD_MIN_LENGTH = 6;
    private const PASSWORD_MAX_LENGTH = 256;
    private const NAME_MIN_LENGTH = 2;
    private const MAX_LENGTH = 255;
    /** Size of loom_shopvm_user.role */
    private const ROLE_MAX_LENGTH = 64;
    private const MOBILE_PATTERN = '/^\+?[0-9]{10,15}$/';

    /**
     * @var UserInterfaceFactory
     */
    private $userFactory;

    /**
     * @var UserRepositoryInterface
     */
    private $userRepository;

    /**
     * @var EncryptorInterface
     */
    private $encryptor;

    /**
     * @param UserInterfaceFactory $userFactory
     * @param UserRepositoryInterface $userRepository
     * @param EncryptorInterface $encryptor
     */
    public function __construct(
        UserInterfaceFactory $userFactory,
        UserRepositoryInterface $userRepository,
        EncryptorInterface $encryptor
    ) {
        $this->userFactory = $userFactory;
        $this->userRepository = $userRepository;
        $this->encryptor = $encryptor;
    }

    /**
     * @inheritdoc
     */
    public function resolve(
        Field $field,
        $context,
        ResolveInfo $info,
        array $value = null,
        array $args = null
    ) {
        $input = $args['input'] ?? [];

        $name = trim((string)($input['name'] ?? ''));
        $email = mb_strtolower(trim((string)($input['email'] ?? '')));
        $role = trim((string)($input['role'] ?? ''));
        $password = (string)($input['password'] ?? '');
        $mobile = $this->normalizeMobile((string)($input['mobile_number'] ?? ''));

        $this->validate($name, $email, $role, $password, $mobile);

        if ($this->exists('getByEmail', $email)) {
            throw new GraphQlAlreadyExistsException(__('An account with this email already exists.'));
        }
        if ($mobile !== null && $this->exists('getByMobileNumber', $mobile)) {
            throw new GraphQlAlreadyExistsException(__('An account with this mobile number already exists.'));
        }

        /** @var UserInterface $user */
        $user = $this->userFactory->create();
        $user->setName($name)
            ->setEmail($email)
            ->setRole($role)
            ->setMobileNumber($mobile)
            ->setPassword($this->encryptor->getHash($password, true));

        try {
            $user = $this->userRepository->save($user);
        } catch (AlreadyExistsException $e) {
            // Race: another request registered the same email/mobile in between
            throw new GraphQlAlreadyExistsException(__('An account with this email or mobile number already exists.'));
        }

        // Re-load so created_at / updated_at (set by MySQL) are returned
        $user = $this->userRepository->getById((int)$user->getId());

        return [
            'success' => true,
            'message' => __('Registration successful.'),
            'user' => [
                'id' => (int)$user->getId(),
                'name' => $user->getName(),
                'email' => $user->getEmail(),
                'role' => $user->getRole(),
                'mobile_number' => $user->getMobileNumber(),
                'created_at' => $user->getCreatedAt(),
            ],
        ];
    }

    /**
     * @param string $name
     * @param string $email
     * @param string $role
     * @param string $password
     * @param string|null $mobile
     * @return void
     * @throws GraphQlInputException
     */
    private function validate(string $name, string $email, string $role, string $password, ?string $mobile): void
    {
        if (mb_strlen($name) < self::NAME_MIN_LENGTH || mb_strlen($name) > self::MAX_LENGTH) {
            throw new GraphQlInputException(
                __('Name must be between %1 and %2 characters.', self::NAME_MIN_LENGTH, self::MAX_LENGTH)
            );
        }
        if (mb_strlen($email) > self::MAX_LENGTH || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new GraphQlInputException(__('Enter a valid email address.'));
        }
        // Roles are free text for now (demo data, will change); only length is checked
        if ($role === '' || mb_strlen($role) > self::ROLE_MAX_LENGTH) {
            throw new GraphQlInputException(
                __('Role is required and must be at most %1 characters.', self::ROLE_MAX_LENGTH)
            );
        }
        $passLength = mb_strlen($password);
        if ($passLength < self::PASSWORD_MIN_LENGTH || $passLength > self::PASSWORD_MAX_LENGTH) {
            throw new GraphQlInputException(
                __('Password must be at least %1 characters.', self::PASSWORD_MIN_LENGTH)
            );
        }
        if ($mobile !== null && !preg_match(self::MOBILE_PATTERN, $mobile)) {
            throw new GraphQlInputException(__('Enter a valid mobile number (10 to 15 digits).'));
        }
    }

    /**
     * Strip spaces, dashes, dots and brackets; empty becomes null
     *
     * @param string $mobile
     * @return string|null
     */
    private function normalizeMobile(string $mobile): ?string
    {
        $mobile = preg_replace('/[\s\-().]/', '', $mobile);
        return $mobile === '' ? null : $mobile;
    }

    /**
     * @param string $method repository lookup method
     * @param string $value
     * @return bool
     */
    private function exists(string $method, string $value): bool
    {
        try {
            $this->userRepository->{$method}($value);
            return true;
        } catch (NoSuchEntityException $e) {
            return false;
        }
    }
}
