# Loom_ShopVM

Magento backend (GraphQL) for the Shop VM React app in `/shop-vm`
(live: https://dev2.theloom.in/shop-vm/).

## Conventions
- All GraphQL types/queries/mutations are prefixed `shopVm` / `ShopVm`.
- Schema: `etc/schema.graphqls`. Resolvers: `Model/Resolver/`.
- Tables (when added): `etc/db_schema.xml`, prefixed `loom_shopvm_`.
  Adding tables needs `bin/magento setup:upgrade`.

## Test
```graphql
{ shopVmPing { status module store_code timestamp } }
```

## Users (`loom_shopvm_user`)
- Data interface: `Api/Data/UserInterface` → `Model/User`
- Repository: `Api/UserRepositoryInterface` → `Model/UserRepository`
  (`save`, `getById`, `getByEmail`, `getByMobileNumber`, `getList`, `delete`, `deleteById`)
- Roles: free text for now (max 64 chars); the app's list is in `shop-vm/src/components/AuthPage.jsx`
- Passwords are stored as Magento hashes (`EncryptorInterface::getHash`);
  verify with `EncryptorInterface::isValidHash`. Store OTPs hashed the same way.

### Register
```graphql
mutation {
  shopVmRegisterUser(input: {
    name: "Asha Verma"
    email: "asha@store.com"
    role: "Store Manager"
    password: "secret12"
    mobile_number: "9876543210"
  }) {
    success
    message
    user { id name email role mobile_number created_at }
  }
}
```
