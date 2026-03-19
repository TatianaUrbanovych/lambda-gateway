# lambda-gateway

CDK TypeScript project that deploys a Lambda + API Gateway integration plus secrets handling.

## Project structure

- `bin/lambda-gateway.ts` - CDK app entrypoint
- `lib/lambda-gateway-stack.ts` - main stack with API Gateway + Lambda
- `lib/secrets-stack.ts` - secrets stack (SecretManager usage)
- `src/lambda/handler.ts` - Lambda handler code
- `src/utils/fetchSecret.ts` - helper to read secret from AWS Secrets Manager

## Prerequisites

- Node.js (16+)
- npm
- AWS CLI configured (credentials + region)
- AWS CDK v2 (install with `npm install -g aws-cdk` or via `npx cdk`)

## Setup

1. Clone repo
2. `npm install`
3. `npm run build`

## Local development

- `npm run watch` - compile on change
- `npm run test` - run jest tests (if any)

## CDK commands

- `npx cdk synth` - generate CloudFormation template
- `npx cdk diff` - compare deployed stacks
- `npx cdk deploy` - deploy stacks
- `npx cdk destroy` - remove deployed resources

## Behavior

- API Gateway triggers Lambda.
- Lambda may call `fetchSecret` to get value from Secrets Manager.
- `secrets-stack` provisions and manages secrets used by Lambda.

## Notes

- Update `cdk.json` / `context` as needed (account/region).
- Ensure AWS permissions allow Secrets Manager, Lambda, API Gateway, IAM, CloudFormation.

## Quick command example

```bash
npm install
npm run build
npx cdk synth
npx cdk deploy
```
