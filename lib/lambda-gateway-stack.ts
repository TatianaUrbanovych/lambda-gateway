import * as cdk from 'aws-cdk-lib/core'
import { Construct } from 'constructs'
import * as lambda from 'aws-cdk-lib/aws-lambda'
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs'
import * as path from 'path'
import * as apigateway from 'aws-cdk-lib/aws-apigatewayv2'
import * as api_integrations from 'aws-cdk-lib/aws-apigatewayv2-integrations'
import { SecretsStack } from './secrets-stack'
import * as iam from 'aws-cdk-lib/aws-iam'

export class LambdaGatewayStack extends cdk.Stack {
  private readonly secretsStack: SecretsStack
  constructor(
    scope: Construct,
    id: string,
    props?: cdk.StackProps & { secretsStack: SecretsStack },
  ) {
    super(scope, id, props)
    // this.secretsStack = props?.secretsStack as SecretsStack
    this.secretsStack = props!.secretsStack

    const exampleLambda = new NodejsFunction(this, 'ExampleLambda', {
      runtime: lambda.Runtime.NODEJS_22_X,
      entry: path.join(__dirname, '../src/lambda/handler.ts'),
      handler: 'lambdaFunc',
      functionName: `${this.stackName}-example-lambda`,
    })

    new cdk.CfnOutput(this, 'ExampleLambdaArn', {
      value: exampleLambda.functionArn,
      description: 'ARN of the example Lambda function',
    })

    const homeLambda = new NodejsFunction(this, 'HomeLambda', {
      runtime: lambda.Runtime.NODEJS_22_X,
      entry: path.join(__dirname, '../src/lambda/handler.ts'),
      handler: 'homeRoute',
      functionName: `${this.stackName}-home-route-lambda`,
    })

    const httpApi = new apigateway.HttpApi(this, 'FirstApi', {
      apiName: 'FirstApi',
      description: 'API Gateway for Lambda integration with CDK',
      corsPreflight: {
        allowOrigins: ['*'],
        allowMethods: [apigateway.CorsHttpMethod.ANY],
        allowHeaders: ['*'],
      },
    })

    httpApi.addRoutes({
      path: '/',
      methods: [apigateway.HttpMethod.GET],
      integration: new api_integrations.HttpLambdaIntegration(
        'HomeIntegration',
        homeLambda,
      ),
    })

    new cdk.CfnOutput(this, 'HttpApiUrl', {
      value: httpApi.url ?? '',
      description: 'URL of the HTTP API',
    })

    const createProfileLambda = new NodejsFunction(
      this,
      'CreateProfileLambda',
      {
        runtime: lambda.Runtime.NODEJS_22_X,
        entry: path.join(__dirname, '../src/lambda/handler.ts'),
        handler: 'createProfileRoute',
        functionName: `${this.stackName}-profile-lambda`,
      },
    )

    httpApi.addRoutes({
      path: '/profile',
      methods: [apigateway.HttpMethod.POST],
      integration: new api_integrations.HttpLambdaIntegration(
        'CreateProfileIntegration',
        createProfileLambda,
      ),
    })

    const welcomeLambda = new NodejsFunction(this, 'WelcomeLambda', {
      runtime: lambda.Runtime.NODEJS_22_X,
      entry: path.join(__dirname, '../src/lambda/handler.ts'),
      handler: 'welcomeRoute',
      functionName: `${this.stackName}-welcome-lambda`,
      environment: {
        USERNAME: 'Tatiana',
      },
    })

    httpApi.addRoutes({
      path: '/welcome',
      methods: [apigateway.HttpMethod.GET],
      integration: new api_integrations.HttpLambdaIntegration(
        'WelcomeIntegration',
        welcomeLambda,
      ),
    })

    const loginLambda = new NodejsFunction(this, 'LoginLambda', {
      runtime: lambda.Runtime.NODEJS_22_X,
      entry: path.join(__dirname, '../src/lambda/handler.ts'),
      handler: 'loginRoute',
      functionName: `${this.stackName}-login-route-lambda`,
    })

    loginLambda.addEnvironment('SECRET_ID', this.secretsStack.secret.secretName)

    loginLambda.addToRolePolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          'secretsmanager:GetSecretValue',
          'secretsmanager:DescribeSecret',
        ],
        resources: [this.secretsStack.secret.secretArn],
      }),
    )

    httpApi.addRoutes({
      path: '/login',
      methods: [apigateway.HttpMethod.POST],
      integration: new api_integrations.HttpLambdaIntegration(
        'LoginIntegration',
        loginLambda,
      ),
    })
  }
}
