<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Magento\Framework\Encryption\EncryptorInterface;
use Loom\ShopVM\Api\UserRepositoryInterface;

class LoginUser implements ResolverInterface
{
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
        UserRepositoryInterface $userRepository,
        EncryptorInterface $encryptor
    ) {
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

        $email = mb_strtolower(trim((string)($input['email'] ?? '')));
        $password = (string)($input['password'] ?? '');
        $mobile = $this->normalizeMobile((string)($input['mobile_number'] ?? ''));
        $result = $this->exists('getByEmail', $email, $password);
        return $result;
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
    private function exists(string $method, string $value, string $password): array
    {
        try {
           $user =  $this->userRepository->{$method}($value);
           if($user && $user->getId()) {
            $passwordHash = $user->getPassword();
            if ($this->encryptor->validateHash($password, $passwordHash)) {
               return [
                    'success' => true,
                    'message' => __('Login successful.'),
                    'token' => 'dummy-token', // Replace with actual token generation logic
                ];
            } else {
                // if passwords don't match, return false
                return [
                    'success' => false,
                    'message' => __('Invalid email or password.'),
                ];
            }
           } else {
            return [
                'success' => false,
                'message' => __('Invalid email or password.'),
            ];
           }
        } catch (NoSuchEntityException $e) {
            return [
                'success' => false,
                'message' => __('Invalid email or password.'),
            ];
        }
    }
}
