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