import * as cdk from 'aws-cdk-lib/core'
import { Construct } from 'constructs'
import * as lambda from 'aws-cdk-lib/aws-lambda'
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs'
import * as path from 'path'
import * as apigateway from 'aws-cdk-lib/aws-apigatewayv2'
import * as api_integrations from 'aws-cdk-lib/aws-apigatewayv2-integrations'

export class LambdaGatewayStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props)

    const exampleLambda = new NodejsFunction(this, 'ExampleLambda', {
      runtime: lambda.Runtime.NODEJS_22_X,
      entry: path.join(__dirname, '../src/lambda/handler.ts'),
      handler: 'lambdaFunc',
      functionName: 'ExampleLambda',
    })

    const homeLambda = new NodejsFunction(this, 'HomeLambda', {
      runtime: lambda.Runtime.NODEJS_22_X,
      entry: path.join(__dirname, '../src/lambda/handler.ts'),
      handler: 'homeRoute',
      functionName: 'HomeLambda',
    })

    new cdk.CfnOutput(this, 'ExampleLambdaArn', {
      value: exampleLambda.functionArn,
      description: 'ARN of the example Lambda function',
    })

    const httpApi = new apigateway.HttpApi(this, 'FirstApi', {
      apiName: 'FirstApi',
      description: 'API Gateway for Lambda integration with CDK',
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
  }
}
