# SORTIQ: AI-POWERED WASTE SORTING MOBILE APPLICATION

## Draft Chapters 4–7

**Prepared from the project files currently available in the workspace.** Replace bracketed fields and confirm the proposed timeline and budget with the actual project records before submitting this draft.

---

# CHAPTER 4: PROPOSED SYSTEM ARCHITECTURE

## 4.0 Introduction

This chapter describes the architecture of SortIQ, a mobile application that helps users identify waste materials and view a recommended disposal or recycling bin. The implementation consists of a React Native mobile client, a Flask API, and a custom YOLOv8 model stored in the project as `best.pt`. Firebase Authentication is used for account sign-in and registration. Scan history and statistics are stored on the mobile device using AsyncStorage.

The mobile application sends an image to the API only after the user selects **Analyze**. The API runs object detection and returns labels, confidence values, bounding-box coordinates, and bin recommendations. The mobile app displays the result and can save it to the device's scan history.

## 4.1 System Architecture and Data Flow

Figure 1 presents the implemented data flow. Firebase is used for authentication; the current code does not store scan history in Firestore or another cloud database.

```mermaid
flowchart LR
    U[User]
    M[SortIQ React Native mobile app]
    A[Flask REST API]
    Y[YOLOv8 model: best.pt]
    F[Firebase Authentication]
    L[AsyncStorage on device]

    U -->|Capture or choose image| M
    M -->|Register or sign in| F
    M -->|POST image as multipart field file to /predict| A
    A -->|Run object detection| Y
    Y -->|Classes, confidence, boxes| A
    A -->|JSON detections and bin recommendations| M
    M -->|Save, read, or delete scan history| L
```

**Figure 1: SortIQ System Architecture and Data Flow**

The request and response flow is as follows:

1. The user takes a photo or selects one image from the gallery.
2. After the user chooses to analyze it, the app checks whether the configured API is reachable and sends the image to `POST /predict` as multipart form data in the `file` field.
3. The Flask API opens the image and passes it to the YOLOv8 model.
4. The API maps model class IDs to the configured material labels and bin recommendations, then returns JSON containing `detectedItems`, `recommendedBin`, `summary`, and `boundingBoxes`.
5. The app normalizes the response and presents each detection, confidence percentage, bin recommendation, and bounding box.
6. If the user selects **Save result**, the result is stored locally on that device and appears in the history and statistics screens.

## 4.2 System Components

| Component | Responsibility | Implementation reflected in the project |
|---|---|---|
| Mobile application | Account screens, image selection, API requests, results, history, profile, and statistics | React Native; screens are in `mobile-app/app/` |
| Image capture and selection | Obtain one photo from the camera or gallery after the relevant user action | `react-native-image-picker` |
| Detection API | Accept an image, run inference, and return detection data | Flask routes `/` and `/predict` in `app.py` |
| Detection model | Identify supported waste objects and return confidence and box coordinates | Ultralytics YOLOv8 weights in `best.pt` |
| Authentication | Register, sign in, maintain the signed-in state, and sign out | Firebase Authentication |
| Local scan storage | Save, list, and delete scan records; supply data to history and statistics | AsyncStorage on the device |
| Configuration | Provide the API base URL and Firebase application settings to the mobile build | `mobile-app/.env` (keep credentials private) |

## 4.3 Supported Detection Labels and API

The current API maps the model's class IDs as follows:

| Class ID | Display label | Recommended bin text returned by the API |
|---:|---|---|
| 0 | CAN | can recycling |
| 1 | GLASS | Glass bin |
| 2 | PAPER CUP | Paper recycling |
| 3 | PET | Blue bin |
| 4 | TETRA | tetra recycling |
| 5 | TRASH | trash bin |
| 6 | WRAPPER | wrapper bin |

These recommendations are the application's current configured suggestions. Their suitability can depend on local waste collection rules, so they should be checked against the intended deployment location.

The API's `GET /` route serves the web page when available and is also used by the app as a health check. `POST /predict` expects an uploaded image under the `file` field. A missing image returns HTTP 400. A successful request returns a JSON result; an inference exception returns HTTP 500.

## 4.4 Technology Choices

| Area | Technology | Role |
|---|---|---|
| Mobile client | React Native (JavaScript) | Cross-platform mobile interface; current project includes an Android application |
| Navigation and screens | React Navigation | Movement between the app's screens |
| Image selection | React Native Image Picker | Camera and gallery image selection |
| API | Python Flask with Flask-CORS | Receives image requests and returns JSON |
| Computer vision | Ultralytics YOLOv8 and PyTorch | Object detection using the project's model weights |
| Image handling | Pillow | Opens uploaded image data before inference |
| Account authentication | Firebase Authentication | Email and password registration and sign-in |
| On-device persistence | AsyncStorage | Stores saved scan results locally |
| Runtime configuration | `react-native-config` and environment settings | Supplies API and Firebase configuration to the app |

## 4.5 Deployment Environment

The mobile app is configured to call the detection service using `API_BASE_URL`. The project README describes Android development and APK build procedures. The code does not establish a specific production API host or a production release process; state the actual host and deployment arrangement here once confirmed: **[insert API hosting provider, deployment date, and release method, if deployed]**.

For a physical Android device, the API address must be reachable from the device. A local development address such as `localhost` refers to the phone itself, not the developer's computer. A production deployment should use an appropriately protected HTTPS endpoint and should not expose development settings as production settings.

## 4.6 Architecture Limitations and Assumptions

The current implementation uses Firebase Authentication for accounts, but scan history is kept in device storage and is not synchronized to the user's account. The codebase does not show an administrator console, a cloud scan database, or a model-training pipeline. The model's measured accuracy, training dataset, and deployment latency were not supplied in the inspected files; these should only be reported after evaluation and confirmation from project records.

---

# CHAPTER 5: SYSTEM DESIGN

## 5.0 Introduction

This chapter describes how users interact with SortIQ and how the main parts of the implemented system relate to one another. The design covers account access, image-based waste detection, result review, and local scan management.

## 5.1 Actors and Use Cases

The primary actor is the **User**. The detection API and Firebase Authentication are external services that support the user's actions. The current implementation does not include a separate administrator role.

```mermaid
flowchart LR
    U[User]
    subgraph S[SortIQ mobile application]
      R[Register]
      I[Sign in / Sign out]
      C[Capture or select image]
      D[Request waste detection]
      V[View detections and bin suggestions]
      SV[Save scan]
      H[View or delete scan history]
      ST[View scan statistics]
      P[View profile and service status]
    end
    FB[Firebase Authentication]
    API[Flask detection API]

    U --> R
    U --> I
    U --> C
    U --> V
    U --> SV
    U --> H
    U --> ST
    U --> P
    R --> FB
    I --> FB
    C --> D
    D --> API
    API --> V
    SV --> H
    SV --> ST
```

**Figure 2: SortIQ Use Case Diagram**

| Use case | Actor | Description |
|---|---|---|
| Register | User | Creates an account with an email address and password through Firebase Authentication. |
| Sign in / Sign out | User | Authenticates with Firebase or ends the current session. |
| Capture or select image | User | Takes a photo using the device camera or selects a photo from the gallery. |
| Request waste detection | User | Submits the selected image to the configured Flask API. |
| View detection result | User | Reviews detected labels, confidence values, bounding boxes, and bin recommendations. |
| Save scan | User | Saves the current result to local device storage. |
| View or delete scan history | User | Reviews saved scans and removes a selected record from the device. |
| View statistics | User | Reviews totals and material counts calculated from locally saved scans. |
| View profile and service status | User | Views account information and checks whether the detection API is reachable. |

## 5.2 Main Screen Design

| Screen | Main purpose |
|---|---|
| Login and registration | Provide account access using email and password. |
| Dashboard | Start a scan, see locally derived scan totals, and revisit recent scans. |
| Scan | Capture or select an image, preview it, and start analysis. |
| Result | Show detected objects, confidence values, bounding boxes, and bin suggestions; allow the user to save the result. |
| History | Display saved scan records and allow deletion from local storage. |
| Statistics | Summarize the locally stored scans by detected material. |
| Profile and settings | Show signed-in account information and detection-service connection status. |

## 5.3 Data Design

The current project does not define a relational database schema for scans. The following table describes the scan object assembled by the mobile application and persisted in AsyncStorage when the user saves a result. Field presence may vary depending on the model response and the scan flow.

| Scan field | Description |
|---|---|
| `id` | Locally generated identifier assigned when saving a scan. |
| `createdAt` | ISO timestamp assigned when saving the record. |
| `imageUri` | Device URI used by the app to display the image. |
| `imageSize` | Image width and height when available. |
| `analyzedAt` | Timestamp added by the scan screen after a successful prediction. |
| `detectedClass` | Highest-confidence detected label used as the primary result. |
| `confidence` | Confidence value for the primary result, represented from 0 to 1. |
| `detectedItems` | List of detected labels, confidences, and bin suggestions. |
| `boundingBoxes` | Object coordinates and associated detection data returned by the API. |
| `recommendedBin` | Bin suggestion for the highest-confidence detection. |
| `summary` | Short API result summary. |

Firebase Authentication manages identity separately. In the current implementation, saved scan objects are not linked to Firebase user IDs and are not synchronized between devices.

## 5.4 Detection Process

The Flask API receives the uploaded image and invokes the YOLO model. For every returned box, it reads the class ID, confidence, and coordinates, then maps the class ID to a display label and bin suggestion. It sorts detections by confidence to select the top-level `recommendedBin`. The mobile app adapts the API response for display and draws the returned bounding boxes over the image.

When the model returns no boxes, the API returns an empty detection list and uses the fallback text `General waste bin` for the top-level recommendation. The app presents the result and provides guidance to try a clearer photo when no recognizable object is found.

## 5.5 Validation and Error Handling

The mobile client checks API reachability before upload, limits the request wait to 30 seconds, and displays user-facing messages for offline, timeout, and API errors. The backend returns an error if the image field is missing and catches exceptions that occur during image processing or inference. Additional image type and file size validation should be documented here if it is added to the implementation.

---

# CHAPTER 6: PROJECT TIMELINE AND BUDGET

## 6.0 Introduction

This chapter provides an **indicative** implementation schedule and a budget template. The project files show a working mobile app and API, but do not include a verified academic calendar, a record of work dates, or actual expenditure. Therefore, the schedule below is a planning proposal, not a claim that each phase has already been completed. Adjust it to match the actual project period and supervisor's requirements.

## 6.1 Proposed Project Timeline

| Phase | Activity | Indicative period | Deliverable |
|---|---|---:|---|
| 1 | Confirm requirements, scope, supported waste classes, and assessment criteria | Weeks 1–2 | Approved requirements and scope |
| 2 | Review related work and document system requirements | Weeks 2–3 | Literature review and requirements specification |
| 3 | Review the image dataset and model provenance; document class labels and data preparation | Weeks 3–4 | Dataset and model documentation |
| 4 | Design the mobile screens, API flow, and data handling | Weeks 4–5 | System diagrams and interface design |
| 5 | Implement or refine account access, camera/gallery selection, and mobile screens | Weeks 5–7 | Mobile application build |
| 6 | Implement or refine the Flask inference endpoint and model label mapping | Weeks 6–8 | Detection API |
| 7 | Integrate mobile client, API, and local scan storage | Weeks 8–9 | Integrated application |
| 8 | Evaluate supported classes, API behavior, usability, and response time; record actual results | Weeks 9–10 | Evaluation results and issue log |
| 9 | Resolve priority issues and prepare final documentation and demonstration | Weeks 10–12 | Final report and demonstration build |

**Table 1: Indicative SortIQ Project Timeline**

## 6.2 Budget

Actual costs were not available in the project files. Complete this table using receipts, provider invoices, or reasonable local quotations. Enter zero only where the resource was genuinely free or supplied at no cost.

| Item | Description | Estimated/actual cost (KES) |
|---|---|---:|
| Internet and data | Development, API communication, and research | [Enter amount] |
| Transport | User consultation, demonstrations, or field evaluation, if applicable | [Enter amount or N/A] |
| Hosting | API hosting and any associated compute usage | [Enter amount or N/A] |
| Domain name | Domain purchase or renewal, if used | [Enter amount or N/A] |
| Testing devices or accessories | Only costs specifically incurred for the project | [Enter amount or N/A] |
| Printing and binding | Copies required by the institution | [Enter amount] |
| Other | Describe each additional project expense | [Describe and enter amount] |
| **Total** | **Sum of actual or estimated entries above** | **[Calculate total]** |

**Table 2: SortIQ Project Budget**

---

# CHAPTER 7: ETHICAL CONSIDERATIONS

## 7.0 Introduction

SortIQ processes photographs selected by the user and provides automated waste-category suggestions. Ethical practice requires clear communication about image processing, careful handling of account information, honest reporting of model limitations, and respectful evaluation with participants. This chapter should be aligned with the institution's research ethics requirements and the rules that apply in the project's deployment location.

## 7.1 Image Privacy and Data Minimization

The app sends an image to the configured detection server after the user chooses to analyze it. Users should be informed of this transmission before using the feature. Photos may incidentally contain faces, addresses, location clues, or other personal details; users should be encouraged to frame the waste item and avoid unnecessary personal information in the image.

The inspected backend processes uploaded image data for inference and does not show code that saves the uploaded image to a project database. The mobile app stores a scan result locally only when the user chooses **Save result**; the saved object includes an image URI and detection data. The project should verify whether the hosting platform, operating system, backups, or diagnostic logs retain copies, and describe the actual retention behavior accurately.

## 7.2 Account Security and Access

Email and password account handling is provided through Firebase Authentication. Firebase configuration values and API credentials should be managed as configuration, not copied into public documentation or source-control commits. Users should be able to sign out, and device-local scan history should be explained as remaining on the device unless the user deletes it or clears application data.

The current code does not connect saved scans to a signed-in account, does not provide cloud synchronization, and does not show an administrator interface for reading user scans. Documentation should not promise account-based history backup or administrator controls unless those features are implemented.

## 7.3 Consent and Camera/Gallery Permissions

Camera or gallery access should be requested only when the user chooses the corresponding image-selection action. The app requests Android camera permission for camera use and provides a message if permission is denied. Users should be told why the permission is needed and should retain the choice to decline; they can still use the gallery route where device permissions and operating-system behavior permit.

If the project collects feedback, conducts interviews, or tests the app with people, participation should be voluntary. Explain the purpose of the activity, what information will be recorded, how it will be used, and how participants can stop participating. Obtain the approvals required by the institution before beginning formal human-participant research.

## 7.4 Responsible AI and Model Limitations

The detector can misclassify objects, fail to detect an item, or provide a confidence value that should not be interpreted as a guarantee of correctness. The system should present its result as decision support and allow users to use local waste-collection guidance when the recommendation is uncertain. Evaluation should report per-class performance and the evaluation data used, rather than claiming a single accuracy figure without evidence.

The model's dataset, class balance, training procedure, and measured performance were not established by the inspected project files. These details should be verified from training records and documented before making claims about model accuracy, representativeness, or suitability for particular communities or locations.

## 7.5 Fairness, Accessibility, and Environmental Guidance

The interface should use readable text, clear labels, and simple navigation so that people with different levels of digital experience can use it. Testing should include a range of image conditions and supported waste classes. Bin recommendations should be reviewed for the intended local context because collection and recycling rules may differ by location and service provider.

## 7.6 Secure and Responsible Deployment

The API should be deployed with appropriate transport security, access controls, and operational monitoring. Development settings should not be used for a public production service. Uploaded content and logs should be limited to what is needed to provide and maintain the service, and any retention period should be disclosed to users.

## 7.7 Open-Source Software and Acknowledgements

The project uses third-party software packages, including React Native, Flask, Ultralytics, PyTorch, Pillow, Firebase libraries, and AsyncStorage. Before distribution, review the licenses for the exact versions used and comply with their attribution and redistribution terms. Cite datasets, pretrained weights, and any externally sourced images or code according to their applicable terms.

---

## Items to Confirm Before Submission

1. The official project title, student name, registration number, department, institution, and supervisor.
2. The model's dataset, training process, class mapping, and measured evaluation results.
3. The actual API hosting provider, production URL, deployment state, and security configuration.
4. The real project dates and the institution's preferred timeline format.
5. The actual budget and whether formal user testing or participant research was conducted.
6. The intended local recycling guidance for each recommended bin.

**Accuracy note:** No performance scores, user-test results, deployment claims, or actual costs have been invented in this draft. The timeline is clearly marked as indicative, and the budget contains fields for verified figures.
