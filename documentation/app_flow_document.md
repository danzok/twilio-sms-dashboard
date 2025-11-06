# App Flow Document

# Twilio SMS Dashboard App Flow Document

## Onboarding and Sign-In/Sign-Up
A new admin user first arrives at the landing page, which prompts for an email address to initiate the passwordless login. The user enters their company email and clicks the button labeled "Send Me a Link." The application sends a secure magic link to that address if it appears in the approved users list stored in the database. If the email is not yet approved, the user sees a clear message explaining that access is pending and to contact a super-admin. 

When the user clicks the magic link in their email, they are taken back to the application and their session is established automatically. They land on the main dashboard without ever setting or entering a password. A sign-out option appears in the header. Clicking it immediately ends the session and redirects the user to the sign-in page. If the user loses access to their magic link, they can return to the sign-in page, re-enter their email, and request a fresh link. No separate password reset flow is needed since the entire login process is based on emailed tokens.

## Main Dashboard or Home Page
After successful login, the user sees the dashboard view with a fixed sidebar on the left and a header running along the top. The sidebar lists three main sections: Customer Data, SMS Campaigns, and Admin Controls. The header displays the application logo on the left and the user’s email along with a sign-out button on the right. The main content area remains blank until one of the sidebar items is selected.

Clicking Customer Data highlights that tab and reveals the customer management interface. Choosing SMS Campaigns highlights that section and reveals the campaign composer and history. Selecting Admin Controls highlights the admin section and shows the list of approved emails and the form to add or remove new ones. Users move between these sections simply by clicking the corresponding link in the sidebar.

## Detailed Feature Flows and Page Transitions

### Customer Data Management Flow
When the user clicks on Customer Data in the sidebar, they land on a page that shows an upload form at the top and a data table below. The upload form has a file selector labeled "Choose CSV or Excel File." The user selects a file from their computer and clicks "Upload." The application parses the file on the server, validates each phone number, state, and optional tag entry, and saves correct records to the database. If any records fail validation, the page shows an inline error summary and highlights the problem rows in the table. Once the upload succeeds, the table refreshes to show all stored customer records. The table supports sorting by phone or state, a search input above it filters records live, and pagination controls appear at the bottom if there are more than twenty entries.

### SMS Campaign Creation and History Flow
Clicking SMS Campaigns in the sidebar opens a split view. The top half presents a campaign creation form with a dropdown listing all states currently stored in the customer table and a text area for the message body. The user chooses one or more states, types the SMS content, and clicks "Send Campaign." The application disables the form and shows a spinner while it fetches matching phone numbers, loops through them using the Twilio SDK, and dispatches messages. Once complete, a toast notification confirms the number of successful sends and any failures. Below the form, a history table lists past campaigns with columns for date, targeted states, total messages sent, and success rate. Each row can be clicked to expand and show more detailed logs or an export button to download the campaign data as CSV.

### Admin Controls Flow
Selecting Admin Controls displays a simple list of approved email addresses in a table and a form above it to add a new admin email. The user types an address and clicks "Add User." The table updates to include the new email. To remove an email, the user clicks a delete icon next to that row and confirms the action in a small modal. Once confirmed, the address is removed immediately and a toast confirms the deletion. Any unauthorized or invalid email input triggers an inline error message and no change to the list.

## Settings and Account Management
Users do not manage detailed profiles in this application. All personal data consists of the email used for login, which cannot be changed directly on the dashboard. Notification preferences are fixed since magic links handle sign-in. Theme options are limited to a consistent light mode. The only account control is the sign-out button in the top right corner of the header, which returns the user to the sign-in page. This simple model keeps the focus on core SMS marketing tasks.

## Error States and Alternate Paths
If the user enters an email that is not in the approved list, the sign-in page displays a clear, friendly message explaining that access is restricted and suggests contacting an existing super-admin. If a magic link expires or is invalid, clicking it shows an error screen with a button to return to the sign-in page and request a new link. During CSV upload, any file type other than CSV or Excel triggers an immediate rejection with an alert stating "Unsupported file type." Validation failures in the file parsing step are shown inline with row highlights. If the user loses internet connectivity mid-upload or during a campaign send, a full-page error banner appears explaining the network issue and offering a retry button. Unauthorized access attempts to any dashboard route redirect to the sign-in page. Server-side errors in Twilio integration or database queries result in toast errors and a gentle suggestion to try again later.

## Conclusion and Overall App Journey
From the moment a new admin enters their email to request a login link through everyday usage, the application guides them seamlessly. The magic link sign-in flow grants secure access without passwords. Once inside, the sidebar leads them effortlessly to manage customer uploads, create targeted SMS campaigns, and control which admin emails are approved. The built-in tables, forms, and feedback messages ensure that every step—from file parsing to message dispatch—is clear and recoverable. By the end of the session, the user has either updated their customer list, launched a new campaign, or adjusted admin access, closing the loop on the daily goals of the SMS marketing dashboard.

---
**Document Details**
- **Project ID**: a56ebea0-b0ca-4e92-b591-7f735204877f
- **Document ID**: c38fe40d-f812-4dfa-a488-494eabfb7683
- **Type**: custom
- **Custom Type**: app_flow_document
- **Status**: completed
- **Generated On**: 2025-11-06T07:55:13.486Z
- **Last Updated**: N/A
