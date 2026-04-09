import { Construct } from 'constructs';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as snsSubscriptions from 'aws-cdk-lib/aws-sns-subscriptions';
import * as cw_actions from 'aws-cdk-lib/aws-cloudwatch-actions';
import { Duration } from 'aws-cdk-lib';

export interface MonitoringConstructProps {
    environment: string;
    restApiId: string;
    restApiName: string;
    webSocketApiId: string;
    munkeyTableName: string;
    alarmEmail?: string;
}

export class MonitoringConstruct extends Construct {
    public readonly alarmTopic: sns.Topic;

    constructor(scope: Construct, id: string, props: MonitoringConstructProps) {
        super(scope, id);

        const { environment, restApiId, restApiName, webSocketApiId, munkeyTableName, alarmEmail } = props;
        const isProd = environment === 'prod';

        // SNS topic for alarm notifications
        this.alarmTopic = new sns.Topic(this, 'AlarmTopic', {
            topicName: `munkey-alarms-${environment}`,
            displayName: `MUN-key ${environment} Alarms`,
        });

        if (alarmEmail) {
            this.alarmTopic.addSubscription(
                new snsSubscriptions.EmailSubscription(alarmEmail)
            );
        }

        const alarmAction = new cw_actions.SnsAction(this.alarmTopic);

        // Alarm 1: API Gateway 5xx error rate > 1%
        const api5xxAlarm = new cloudwatch.Alarm(this, 'Api5xxAlarm', {
            alarmName: `munkey-api-5xx-${environment}`,
            metric: new cloudwatch.Metric({
                namespace: 'AWS/ApiGateway',
                metricName: '5XXError',
                dimensionsMap: { ApiName: restApiName },
                statistic: 'Average',
                period: Duration.minutes(5),
            }),
            threshold: 0.01,
            evaluationPeriods: 2,
            comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
            treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
        });

        // Alarm 2: API Gateway 4xx spike > 20%
        const api4xxAlarm = new cloudwatch.Alarm(this, 'Api4xxAlarm', {
            alarmName: `munkey-api-4xx-${environment}`,
            metric: new cloudwatch.Metric({
                namespace: 'AWS/ApiGateway',
                metricName: '4XXError',
                dimensionsMap: { ApiName: restApiName },
                statistic: 'Average',
                period: Duration.minutes(5),
            }),
            threshold: 0.2,
            evaluationPeriods: 2,
            comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
            treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
        });

        // Alarm 3: DynamoDB throttled requests > 0
        const dynamoThrottleAlarm = new cloudwatch.Alarm(this, 'DynamoThrottleAlarm', {
            alarmName: `munkey-dynamo-throttle-${environment}`,
            metric: new cloudwatch.Metric({
                namespace: 'AWS/DynamoDB',
                metricName: 'ThrottledRequests',
                dimensionsMap: { TableName: munkeyTableName },
                statistic: 'Sum',
                period: Duration.minutes(1),
            }),
            threshold: 0,
            evaluationPeriods: 1,
            comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
            treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
        });

        // Alarm 4: Lambda error rate > 5% (uses math expression)
        const lambdaErrorAlarm = new cloudwatch.Alarm(this, 'LambdaErrorAlarm', {
            alarmName: `munkey-lambda-errors-${environment}`,
            metric: new cloudwatch.MathExpression({
                expression: 'errors / invocations * 100',
                usingMetrics: {
                    errors: new cloudwatch.Metric({
                        namespace: 'AWS/Lambda',
                        metricName: 'Errors',
                        dimensionsMap: { FunctionName: `munkey-${environment}` },
                        statistic: 'Sum',
                        period: Duration.minutes(5),
                    }),
                    invocations: new cloudwatch.Metric({
                        namespace: 'AWS/Lambda',
                        metricName: 'Invocations',
                        dimensionsMap: { FunctionName: `munkey-${environment}` },
                        statistic: 'Sum',
                        period: Duration.minutes(5),
                    }),
                },
                period: Duration.minutes(5),
            }),
            threshold: 5,
            evaluationPeriods: 2,
            comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
            treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
        });

        // Alarm 5: Lambda p99 duration > 10s
        const lambdaDurationAlarm = new cloudwatch.Alarm(this, 'LambdaDurationAlarm', {
            alarmName: `munkey-lambda-duration-${environment}`,
            metric: new cloudwatch.Metric({
                namespace: 'AWS/Lambda',
                metricName: 'Duration',
                dimensionsMap: { FunctionName: `munkey-${environment}` },
                statistic: 'p99',
                period: Duration.minutes(5),
            }),
            threshold: 10000, // 10 seconds in ms
            evaluationPeriods: 2,
            comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
            treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
        });

        // Wire alarm actions (only in prod)
        if (isProd) {
            [api5xxAlarm, api4xxAlarm, dynamoThrottleAlarm, lambdaErrorAlarm, lambdaDurationAlarm].forEach(
                (alarm) => {
                    alarm.addAlarmAction(alarmAction);
                    alarm.addOkAction(alarmAction);
                }
            );
        }

        // CloudWatch Dashboard
        new cloudwatch.Dashboard(this, 'Dashboard', {
            dashboardName: `munkey-dashboard-${environment}`,
            widgets: [
                [
                    new cloudwatch.GraphWidget({
                        title: 'API Gateway Requests',
                        left: [
                            new cloudwatch.Metric({
                                namespace: 'AWS/ApiGateway',
                                metricName: 'Count',
                                dimensionsMap: { ApiName: restApiName },
                                statistic: 'Sum',
                                period: Duration.minutes(5),
                            }),
                        ],
                        width: 12,
                    }),
                    new cloudwatch.GraphWidget({
                        title: 'API Gateway Errors',
                        left: [
                            new cloudwatch.Metric({
                                namespace: 'AWS/ApiGateway',
                                metricName: '5XXError',
                                dimensionsMap: { ApiName: restApiName },
                                statistic: 'Sum',
                                period: Duration.minutes(5),
                            }),
                            new cloudwatch.Metric({
                                namespace: 'AWS/ApiGateway',
                                metricName: '4XXError',
                                dimensionsMap: { ApiName: restApiName },
                                statistic: 'Sum',
                                period: Duration.minutes(5),
                            }),
                        ],
                        width: 12,
                    }),
                ],
                [
                    new cloudwatch.GraphWidget({
                        title: 'API Gateway Latency',
                        left: [
                            new cloudwatch.Metric({
                                namespace: 'AWS/ApiGateway',
                                metricName: 'Latency',
                                dimensionsMap: { ApiName: restApiName },
                                statistic: 'p50',
                                period: Duration.minutes(5),
                            }),
                            new cloudwatch.Metric({
                                namespace: 'AWS/ApiGateway',
                                metricName: 'Latency',
                                dimensionsMap: { ApiName: restApiName },
                                statistic: 'p99',
                                period: Duration.minutes(5),
                            }),
                        ],
                        width: 12,
                    }),
                    new cloudwatch.GraphWidget({
                        title: 'DynamoDB Consumed Capacity',
                        left: [
                            new cloudwatch.Metric({
                                namespace: 'AWS/DynamoDB',
                                metricName: 'ConsumedReadCapacityUnits',
                                dimensionsMap: { TableName: munkeyTableName },
                                statistic: 'Sum',
                                period: Duration.minutes(5),
                            }),
                            new cloudwatch.Metric({
                                namespace: 'AWS/DynamoDB',
                                metricName: 'ConsumedWriteCapacityUnits',
                                dimensionsMap: { TableName: munkeyTableName },
                                statistic: 'Sum',
                                period: Duration.minutes(5),
                            }),
                        ],
                        width: 12,
                    }),
                ],
            ],
        });
    }
}
