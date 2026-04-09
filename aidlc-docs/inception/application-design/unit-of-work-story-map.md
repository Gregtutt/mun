# Unit of Work — Story Map — MUN-key.com Platform

## Story-to-Unit Mapping

| Story | Title | Unit |
|---|---|---|
| US-1.1 | Admin Creates and Manages a Conference | Application |
| US-1.2 | Admin Monitors Cross-Committee Progress | Application |
| US-2.1 | User Registers and Authenticates | Application (+ Infrastructure for Cognito) |
| US-2.2 | Delegate Joins a Committee Session | Application |
| US-3.1 | Chair Conducts Roll Call | Application |
| US-4.1 | Committee Sets the Agenda | Application |
| US-5.1 | Chair Manages the General Speakers' List | Application |
| US-6.1 | Delegates Submit and Chair Manages Motions | Application |
| US-7.1 | Committee Votes on Resolutions and Motions | Application |
| US-8.1 | Delegates Draft, Validate, and Submit Resolutions | Application |
| US-9.1 | Chair Uses Dashboard Tools and AI Advisor | Application |
| US-10.1 | Delegate Asks AI Questions About Procedure | Application |
| US-11.1 | Observer/Press Covers Committee Proceedings | Application |
| US-12.1 | Users Customize Display and Use Projector Mode | Application |
| US-13.1 | Platform Enforces Free and Paid Tier Boundaries | Application |
| US-14.1 | Platform Supports Multiple Languages | Application |
| US-15.1 | System Generates Debate Log and Exports as PDF | Application |

## Infrastructure Unit — Implicit Stories

The Infrastructure unit has no direct user stories but enables all of them by provisioning:
- Cognito (enables US-2.1, US-2.2)
- DynamoDB (enables all data persistence stories)
- API Gateway REST + WebSocket (enables all real-time stories)
- S3 + CloudFront (enables frontend delivery for all stories)
- Bedrock (enables US-9.1, US-10.1)
- CloudWatch (enables operational monitoring across all stories)

## Coverage Verification

- **Total stories**: 15
- **Stories assigned to Application unit**: 15/15 (100%)
- **Infrastructure unit**: Enables all stories via AWS resource provisioning
- **Unassigned stories**: 0
