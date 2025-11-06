# App Flowchart

flowchart TD
    Start[Start] --> SignIn[Submit email]
    SignIn --> CheckApproval{Email approved}
    CheckApproval -->|Yes| SendLink[Generate magic link]
    CheckApproval -->|No| DenyAccess[Access denied]
    SendLink --> UserClicks[User clicks magic link]
    UserClicks --> AuthSuccess[Authenticated]
    AuthSuccess --> Dashboard[Display dashboard]

    Dashboard --> CustomerData[Customer data tab]
    Dashboard --> SMSCampaigns[SMS campaigns tab]
    Dashboard --> AdminControls[Admin controls tab]

    CustomerData --> UploadCSV[Upload csv file]
    UploadCSV --> ParseCSV[Parse csv]
    ParseCSV --> InsertDB[Insert or update database]
    InsertDB --> ShowTable[Display customer table]

    SMSCampaigns --> ComposeForm[Compose campaign]
    ComposeForm --> ApiSend[Call send api]
    ApiSend --> FetchNumbers[Fetch numbers from db]
    FetchNumbers --> TwilioSend[Send sms via twilio]
    TwilioSend --> LogCampaign[Log campaign in db]
    LogCampaign --> ShowHistory[Display campaign history]

    AdminControls --> ViewUsers[View approved users]
    ViewUsers --> ManageUser[Add or remove email]
    ManageUser --> UpdateDB[Update approved users]
    UpdateDB --> ViewUsers

---
**Document Details**
- **Project ID**: a56ebea0-b0ca-4e92-b591-7f735204877f
- **Document ID**: 30f5daf3-7805-4465-8564-49943d80d569
- **Type**: custom
- **Custom Type**: app_flowchart
- **Status**: completed
- **Generated On**: 2025-11-06T07:53:50.845Z
- **Last Updated**: N/A
