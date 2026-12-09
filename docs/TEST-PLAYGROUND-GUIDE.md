# Test Playground: hướng dẫn luyện Katalon Studio & TrueTest

Khu **Test Playground** (`/playground`) gồm 8 trang luyện tập. Mỗi trang gom một nhóm element hay gặp trong dự án thật. Mỗi khối có dòng **Practice** gợi ý bài tập. Tài liệu này có: bản đồ module, cách chọn locator, mẫu test case, script Katalon mẫu cho các tình huống khó, và bài luyện TrueTest.

---

## 0. Chạy dự án

```bash
npm install
npm start
```

Mở `http://localhost:3000/playground` (CRA tự đổi cổng nếu 3000 đang bận, ví dụ `PORT=3100 npm start`).

Bản deploy: `https://ecom-react-clone-eight.vercel.app/playground`. TrueTest chỉ ghi nhận traffic trên bản này (xem mục 6).

File mẫu để luyện upload/download nằm ở `public/practice-files/` (`sample-image.jpg`, `sample.txt`, `sample.csv`).

---

## 1. Bản đồ module

| # | Module | URL | Element chính | Keyword Katalon luyện |
|---|---|---|---|---|
| 1 | Form Elements | `/playground/forms` | input, password show/hide, textarea + đếm ký tự, radio, checkbox, select có optgroup, select phụ thuộc (load chậm), multi-select, date, time, color, range, upload 1 file / nhiều file, switch, validate, bảng kết quả; input readonly/disabled/prefilled/không id, hidden input | `Set Text`, `Clear Text`, `Check`, `Select Option By Label/Value/Index`, `Select All Option`, `Upload File`, `Get Attribute`, `Verify Element Text` |
| 2 | Buttons & Links | `/playground/buttons` | click, double click, right click + context menu, counter có giới hạn, nút disabled theo checkbox, nút loading, nút toggle (`aria-pressed`), "nút giả" (a/div/span), nút id động, link nội bộ, link hỏng (404), anchor, download | `Click`, `Double Click`, `Right Click`, `Verify Element Clickable / Not Clickable`, `Verify Element Attribute Value`, `Get Url` |
| 3 | Alerts, Frames & Windows | `/playground/alerts-frames-windows` | alert, confirm, prompt, alert trễ 3s, modal HTML (form + validate), modal xác nhận, tab mới, popup window, iframe đơn, iframe lồng nhau, editor trong iframe | `Accept/Dismiss Alert`, `Get Alert Text`, `Set Alert Text`, `Wait For Alert`, `Switch To Frame`, `Switch To Default Content`, `Switch To Window Index/Title`, `Close Window Index` |
| 4 | Dynamic Content & Waits | `/playground/waits` | element ẩn → hiện, element render sau (2–5s ngẫu nhiên), xóa/thêm element, enable/disable input, countdown, text đổi trạng thái, progress bar, load more, thông báo tự biến mất, toast, API giả (random/success/fail) | `Wait For Element Visible / Present / Not Present`, `Wait For Element Clickable`, `Wait For Element Attribute Value`, `Verify Element Not Present` |
| 5 | Web Tables | `/playground/tables` | bảng tĩnh có tfoot, bảng động 42 đơn hàng: search, filter, sort (`aria-sort`), phân trang, số dòng/trang, chọn dòng, chọn tất cả, xóa (confirm), xóa hàng loạt, xem chi tiết, thêm dòng, reset | `Find Web Elements`, `Get Text`, `Verify Element Text`, `Select Option By Value`, `Accept Alert` + WebDriver API |
| 6 | Mouse & Keyboard | `/playground/mouse-keyboard` | menu hover 2 cấp, hover card, tooltip, tooltip `title`, kéo thả bằng mouse event, kéo thả HTML5 (Kanban), range slider, slider tự làm (`role=slider`), bắt phím, phím tắt Ctrl/Cmd+K, copy/paste, scroll trong hộp, lazy load, nút back-to-top | `Mouse Over`, `Drag And Drop To Object`, `Drag And Drop By Offset`, `Send Keys`, `Scroll To Element`, `Execute JavaScript` |
| 7 | UI Widgets | `/playground/widgets` | tabs, accordion, dropdown tự làm (không phải `<select>`), autocomplete (debounce 300ms), date picker, star rating, quantity stepper, carousel (auto play), wizard 3 bước | `Click`, `Set Text`, `Send Keys`, `Verify Element Attribute Value`, `Wait For Element Visible` |
| 8 | Tricky Locators | `/playground/tricky-locators` | id/class/thứ tự thay đổi, element trùng lặp, "sở thú locator" (name, placeholder, data-testid, aria-label, title, class, khoảng trắng thừa, `&nbsp;`, text tách thẻ, chữ hoa thường), 6 kiểu ẩn element, nút bị overlay che, Shadow DOM (open, lồng nhau, closed), SVG, stale element, cookie/localStorage/sessionStorage, rich text editor | `Shadow Root Parent`, `Execute JavaScript`, `Verify Element Present` vs `Visible`, `Enhanced Click`, `Delete All Cookies` |

Trang phụ: `/playground/child-window` (mở từ tab/popup), `/practice-frames/*.html` (nội dung iframe).

---

## 2. Chọn locator: thứ tự ưu tiên

1. **`id` ổn định**: `#submit-btn`. Nhanh và rõ nhất.
2. **Thuộc tính dành cho test**: `[data-testid='submit-order']`.
3. **`name`, `aria-label`, `title`, `placeholder`**: `input[name='search_query']`, `button[aria-label='Delete item']`.
4. **XPath tương đối theo text/ngữ cảnh**: `//h3[text()='Green Hoodie']/ancestor::div[contains(@class,'pg-mini-card')]//button`.
5. **Tránh**: XPath tuyệt đối (`/html/body/div[2]/...`), index mơ hồ (`(//button)[7]`), class sinh tự động (`css-a8f3k`), id có hậu tố ngẫu nhiên.

Mẹo XPath hay dùng trên playground:

| Tình huống | Locator |
|---|---|
| Text có khoảng trắng thừa | `//button[normalize-space()='Padded text']` |
| Text tách qua thẻ con (`Total: <span>$120</span>`) | `//button[normalize-space(.)='Total: $120']` (dùng `.` thay vì `text()`) |
| `&nbsp;` | `//button[normalize-space(translate(., ' ', ' '))='Non breaking space']`. Trong Groovy, ký tự ` ` phải là ký tự thật. Đơn giản hơn: `contains(., 'breaking')` |
| Không phân biệt hoa thường | `//span[translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz')='case sensitive']` |
| id thay đổi nhưng có tiền tố | `//button[starts-with(@id,'action-') and normalize-space()='Delete']` |
| Dòng bảng theo giá trị một cột | `//table[@id='orders-table']//tr[td[normalize-space()='ORD-1005']]` |
| Phần tử SVG | `//*[name()='svg']//*[name()='circle']` hoặc CSS `#svg-circle` |
| Option của dropdown tự làm | `//ul[@id='size-listbox']/li[@data-value='L']` |

Trong Katalon Studio: **Spy Web** để bắt object, **Record Web** để ghi thao tác. Sau khi record, luôn mở Object Repository và sửa locator theo thứ tự ưu tiên trên. Bật **Self-healing** để xem Katalon tự chọn locator dự phòng khi locator chính hỏng.

---

## 3. Mẫu test case

| Trường | Nội dung |
|---|---|
| ID | `TC_FORM_001` |
| Tiêu đề | Đăng ký thành công với dữ liệu hợp lệ |
| Module / URL | Form Elements, `/playground/forms` |
| Tiền điều kiện | Mở trang, form trống |
| Dữ liệu | Full name `Nguyen Van A`, Email `a@example.com`, Password `Katalon123`, Age `25`, Gender `Male`, Country `Vietnam`, City `Da Nang`, Terms ✔ |
| Các bước | 1. Nhập Full name, Email, Password, Age<br>2. Chọn Gender = Male<br>3. Chọn Country = Vietnam, **chờ City hết "Loading cities..."**<br>4. Chọn City = Da Nang<br>5. Tick Terms<br>6. Bấm Submit |
| Kết quả mong đợi | `#form-success` hiện "Thanks Nguyen Van A! Your form was submitted successfully."; `#result-country` = `Vietnam`; `#result-city` = `Da Nang`; `#result-password` = `**********` |
| Loại | Positive, Smoke |

Khi viết test case, tập phủ 4 nhóm: **positive**, **negative** (dữ liệu sai), **boundary** (biên: 17/18/99/100), **UI state** (disabled, ẩn/hiện, thuộc tính `aria-*`).

---

## 4. Test case gợi ý theo module

### 4.1 Form Elements

| ID | Tiêu đề | Bước chính | Kết quả mong đợi |
|---|---|---|---|
| TC_FORM_001 | Submit hợp lệ | Như mẫu ở mục 3 | Thông báo thành công, bảng kết quả đúng từng giá trị |
| TC_FORM_002 | Submit form trống | Bấm Submit ngay | 8 lỗi hiển thị: `#fullName-error`, `#email-error`, `#password-error`, `#age-error`, `#gender-error`, `#country-error`, `#city-error`, `#terms-error`; `#form-error-summary` = "Please fix 8 errors before submitting." |
| TC_FORM_003 | Tuổi biên | Nhập 17, 18, 99, 100 | 17 và 100 báo "Age must be between 18 and 99."; 18 và 99 hợp lệ |
| TC_FORM_004 | Phone chỉ nhận số | Gõ `09ab12-345678` | Giá trị còn `0912345678` (tối đa 10 số) |
| TC_FORM_005 | Show/hide password | Bấm `#toggle-password` | `type` của `#password` đổi `password` → `text`, `aria-label` đổi "Show password" → "Hide password" |
| TC_FORM_006 | City phụ thuộc Country | Chọn Japan | `#city` disabled + "Loading cities..." rồi enabled với Tokyo/Osaka/Kyoto |
| TC_FORM_007 | Đếm ký tự bio | Gõ 250 ký tự | Chỉ nhận 200, `#bio-counter` = "200/200" |
| TC_FORM_008 | Upload | Upload `sample-image.jpg` vào Avatar, 2 file vào Documents | `#avatar-name` = "Selected: sample-image.jpg", `#documents-list` có 2 dòng |
| TC_FORM_009 | Reset | Điền vài trường, bấm Reset | Mọi trường về mặc định, bảng kết quả biến mất |
| TC_FORM_010 | Trạng thái input | Thử Set Text vào `#readonly-input` và `#disabled-input` | Giá trị không đổi; `Verify Element Has Attribute 'readonly'/'disabled'` |
| TC_FORM_011 | Promo không id | Nhập `save10` vào ô placeholder "Enter promo code", bấm Apply | `#promo-result` = "Promo code SAVE10 applied: 10% off" |

### 4.2 Buttons & Links

| ID | Tiêu đề | Kết quả mong đợi |
|---|---|---|
| TC_BTN_001 | Click / double / right click | `#click-result`, `#double-click-result` đúng text; right click mở `#context-menu`, chọn Copy → `#right-click-result` = "You selected: Copy" |
| TC_BTN_002 | Counter biên | Ở 0 nút giảm disabled; bấm tăng 10 lần → `#counter-value` = 10, nút tăng disabled, hiện "Maximum reached" |
| TC_BTN_003 | Nút phụ thuộc checkbox | `#btn-continue` not clickable → tick `#enable-checkbox` → clickable |
| TC_BTN_004 | Nút loading | Bấm `#btn-save` → text "Saving...", disabled → sau ~2s text "Saved", `data-state="done"` |
| TC_BTN_005 | Toggle | `#btn-like` có `aria-pressed="false"` → click → `"true"`, `#like-count` = "1 like" |
| TC_BTN_006 | Nút id động | Click bằng locator không dùng id 3 lần → "Clicked 3 times" |
| TC_BTN_007 | Link hỏng | Click `#link-broken` → URL `/playground/this-page-does-not-exist`, trang có "404: Page Not Found" |

### 4.3 Alerts, Frames & Windows

| ID | Tiêu đề | Kết quả mong đợi |
|---|---|---|
| TC_AFW_001 | Alert | Text alert = "I am a JS Alert"; sau accept → "You successfully clicked an alert" |
| TC_AFW_002 | Confirm Cancel | Dismiss → "You clicked: Cancel" |
| TC_AFW_003 | Prompt | Set Alert Text "Katalon" + accept → "You entered: Katalon"; dismiss → "You cancelled the prompt" |
| TC_AFW_004 | Alert trễ | Không có alert ngay; sau ≤ 3s có alert "This alert appeared after 3 seconds" |
| TC_AFW_005 | Modal validate | Email sai → `#modal-email-error`; email đúng → modal đóng, `#modal-result` = "Subscribed with: …" |
| TC_AFW_006 | Đóng modal 3 cách | Nút X, click backdrop, phím Escape đều đóng `#subscribe-modal` |
| TC_AFW_007 | Tab mới | Click `#link-new-tab` → có 2 cửa sổ; cửa sổ 1 có `#child-heading` = "This is a new window", `#child-source` chứa "tab" |
| TC_AFW_008 | iframe | Trong `#frame-simple` nhập tên → "Hello, <tên>!" |
| TC_AFW_009 | iframe lồng | `#frame-outer` → `#frame-inner` → tick checkbox → `#inner-status` = "Checked" |
| TC_AFW_010 | Editor trong iframe | Iframe title "Rich text editor" (không id) → xóa nội dung `#editor-body`, gõ text mới, verify |

### 4.4 Dynamic Content & Waits

| ID | Tiêu đề | Kết quả mong đợi |
|---|---|---|
| TC_WAIT_001 | Ẩn → hiện | `#finish-a` có trong DOM nhưng không visible; sau Start ≤ 3s thì visible |
| TC_WAIT_002 | Render sau | `#finish-b` không có trong DOM; sau Start ≤ 5s xuất hiện "Hello World!" |
| TC_WAIT_003 | Remove/Add | Remove → `#dynamic-checkbox` not present, "It's gone!"; Add → present, "It's back!" |
| TC_WAIT_004 | Enable input | Enable → `#dynamic-input` clickable, nhập được text, "It's enabled!" |
| TC_WAIT_005 | Countdown | `#btn-wait` disabled 5s rồi text "Click me now!", click → "Great! You waited for the button" |
| TC_WAIT_006 | Trạng thái | `#order-status` `data-status` từ `pending` → `processing` → `completed` |
| TC_WAIT_007 | Progress | `aria-valuenow` = 100, `#progress-message` = "Download complete!" |
| TC_WAIT_008 | Load more | Sau 3 lần Load more: 20 item, nút biến mất, `#no-more-items` hiện |
| TC_WAIT_009 | Message biến mất | `#flash-message` có text đúng rồi not present sau ~3s |
| TC_WAIT_010 | API fail | Mode = Always fail → `#api-error`; Retry với mode Always succeed → `#user-card` |

### 4.5 Web Tables

| ID | Tiêu đề | Kết quả mong đợi |
|---|---|---|
| TC_TBL_001 | Đọc ô bảng tĩnh | Email của nhân viên họ "Le" = `chi.le@example.com`; `#salary-total` = `$11050` = tổng cột Salary |
| TC_TBL_002 | Search | Search "Carol" → mọi dòng có "Carol" ở cột Customer; `#table-info` có "(filtered from 42 total entries)" |
| TC_TBL_003 | Filter | Status = Cancelled → mọi badge là "Cancelled" |
| TC_TBL_004 | Sort | Click header Total 2 lần → `aria-sort="descending"`, cột Total giảm dần |
| TC_TBL_005 | Phân trang | 10 dòng/trang → 5 trang; trang 5 có 2 dòng; "Showing 41 to 42 of 42 entries" |
| TC_TBL_006 | Xóa 1 dòng | Delete ORD-1005 + accept confirm → dòng biến mất, "of 41 entries", `#table-message` = "Order ORD-1005 was deleted" |
| TC_TBL_007 | Hủy xóa | Delete + dismiss confirm → dòng vẫn còn |
| TC_TBL_008 | Xóa hàng loạt | Tick 3 dòng → nút "Delete selected (3)" → accept → còn 39 |
| TC_TBL_009 | Thêm dòng | Customer "Test User", Total 99.5 → `ORD-1043` xuất hiện (sort Order ID giảm dần để thấy ở đầu) |
| TC_TBL_010 | Validate thêm dòng | Customer trống → "Customer name is required."; Total -1 → "Total must be a number greater than 0." |
| TC_TBL_011 | Page total | `#page-total` = tổng cột Total các dòng đang hiển thị |

### 4.6 Mouse & Keyboard

| ID | Tiêu đề | Kết quả mong đợi |
|---|---|---|
| TC_MK_001 | Menu hover 2 cấp | Categories → Electronics → Phones → "You selected: Electronics > Phones" |
| TC_MK_002 | Hover card | Hover user2 → caption "name: user2" visible; View profile → "Viewing profile of user2" |
| TC_MK_003 | Tooltip | Hover `#tooltip-btn` → `#tooltip-text` visible; `#native-tooltip` có `title` = "This is a native browser tooltip" |
| TC_MK_004 | Kéo thả (mouse) | `#droppable` = "Dropped!" |
| TC_MK_005 | Kéo thả HTML5 | "Write test cases" sang cột Done, số đếm Done = 2 |
| TC_MK_006 | Slider | Native: Send Keys ARROW_RIGHT ×5 → 55; custom: `aria-valuenow` thay đổi khi kéo, Home → 0, End → 100 |
| TC_MK_007 | Phím | ENTER → "You pressed: Enter"; Ctrl+A → "You pressed: Control + A" |
| TC_MK_008 | Phím tắt | Ctrl+K → `#shortcut-panel` visible; Escape → not present |
| TC_MK_009 | Copy/paste | Paste vào `#paste-target`, Check → "Match! The text was copied correctly" |
| TC_MK_010 | Scroll | Scroll tới `#scroll-item-42`, Claim → "You claimed item 42"; cuối trang → `#lazy-content` |

### 4.7 UI Widgets

| ID | Tiêu đề | Kết quả mong đợi |
|---|---|---|
| TC_WG_001 | Tabs | Click Reviews → `#tab-reviews[aria-selected=true]`, `#panel-reviews` visible, 2 panel còn lại hidden; `#tab-qa` disabled |
| TC_WG_002 | Accordion | Mở câu 2 → `#faq-btn-2[aria-expanded=true]`, `#faq-panel-1` hidden |
| TC_WG_003 | Dropdown tự làm | Chọn L → "Selected size: L"; click XXL → không đổi |
| TC_WG_004 | Autocomplete | Gõ "an" → 8 gợi ý; chọn Japan → "You selected: Japan" |
| TC_WG_005 | Date picker | +2 tháng, ngày 15 → input = `YYYY-MM-15` đúng tháng |
| TC_WG_006 | Rating | Sao 4 → "You rated this product 4 out of 5", `aria-checked` sao 4 = true |
| TC_WG_007 | Quantity | +2 → 3, `#qty-total` = "$59.97"; nhập 15 → 10 |
| TC_WG_008 | Carousel | Next 2 lần → `#carousel-status` = "Slide 3 of 4", `#carousel-title` = "Free Shipping"; bấm dot 1 → "Slide 1 of 4" |
| TC_WG_009 | Wizard | 3 bước + Express → review đúng; Place order → `#wizard-order-id` khớp regex `WZ-\d{6}` |
| TC_WG_010 | Wizard validate | Username "ab" → "Username must be at least 3 characters."; Back giữ dữ liệu |

### 4.8 Tricky Locators

| ID | Tiêu đề | Kết quả mong đợi |
|---|---|---|
| TC_TL_001 | Id động | Regenerate 3 lần, vẫn click đúng "Delete" → "You clicked: Delete" |
| TC_TL_002 | Element trùng | Add to cart của "Green Hoodie" → "Added Green Hoodie ($59.00)" |
| TC_TL_003 | Sở thú locator | Mỗi element 1 locator, `#zoo-result` đúng cho từng cái |
| TC_TL_004 | Present vs Visible | Khi ẩn: 1–5 present nhưng not visible; `#hidden-removed` not present |
| TC_TL_005 | Bị che | Click thường thất bại (intercepted); JS click hoặc Dismiss overlay → "You clicked the covered button" |
| TC_TL_006 | Shadow DOM | Nhập "hello" trong shadow → `#shadow-result` = "Shadow says: hello"; checkbox shadow lồng → "Checked" |
| TC_TL_007 | SVG | Click circle/square/triangle → text tương ứng |
| TC_TL_008 | Stale | Tìm nút Watch của KTL, Refresh, dùng lại element cũ → StaleElementReferenceException; tìm lại → OK |
| TC_TL_009 | Cookie/storage | Set → đọc lại bằng WebDriver/JS đúng giá trị; Clear all → "(not set)" |
| TC_TL_010 | contenteditable | Thay nội dung bằng "one two three" → "Words: 3" |

---

## 5. Script Katalon mẫu (Groovy)

Các ví dụ dùng **test object tạo trong script** để dễ copy. Khi làm dự án thật, hãy lưu chúng vào **Object Repository**.

### 5.0 Phần đầu chung (đặt ở đầu Test Case)

```groovy
import com.kms.katalon.core.configuration.RunConfiguration
import com.kms.katalon.core.model.FailureHandling
import com.kms.katalon.core.testobject.ConditionType
import com.kms.katalon.core.testobject.SelectorMethod
import com.kms.katalon.core.testobject.TestObject
import com.kms.katalon.core.webui.driver.DriverFactory
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI
import org.openqa.selenium.By
import org.openqa.selenium.Keys
import org.openqa.selenium.StaleElementReferenceException
import org.openqa.selenium.WebElement

String BASE = 'http://localhost:3000'   // hoặc https://ecom-react-clone-eight.vercel.app

TestObject css(String selector) {
    TestObject to = new TestObject(selector)
    to.setSelectorMethod(SelectorMethod.CSS)
    to.setSelectorValue(SelectorMethod.CSS, selector)
    return to
}

TestObject xpath(String xp) {
    TestObject to = new TestObject(xp)
    to.addProperty('xpath', ConditionType.EQUALS, xp)
    return to
}

WebUI.openBrowser('')
WebUI.maximizeWindow()
```

### 5.1 Form: submit hợp lệ (TC_FORM_001)

```groovy
WebUI.navigateToUrl(BASE + '/playground/forms')
WebUI.setText(css('#fullName'), 'Nguyen Van A')
WebUI.setText(css('#email'), 'a@example.com')
WebUI.setText(css('#password'), 'Katalon123')   // dự án thật: setEncryptedText
WebUI.setText(css('#age'), '25')
WebUI.click(css('#gender-male'))
WebUI.check(css('#hobby-music'))
WebUI.selectOptionByLabel(css('#country'), 'Vietnam', false)

// City bị disable khi đang tải: chờ nó clickable rồi mới chọn
WebUI.waitForElementClickable(css('#city'), 5)
WebUI.selectOptionByValue(css('#city'), 'Da Nang', false)

WebUI.selectOptionByLabel(css('#skills'), 'Katalon Studio', false)
WebUI.selectOptionByLabel(css('#skills'), 'TrueTest', false)

String file = RunConfiguration.getProjectDir() + '/Data Files/sample-image.jpg'
WebUI.uploadFile(css('#avatar'), file)

WebUI.check(css('#terms'))
WebUI.click(css('#submit-btn'))

WebUI.verifyElementText(css('#form-success'), 'Thanks Nguyen Van A! Your form was submitted successfully.')
WebUI.verifyElementText(css('#result-country'), 'Vietnam')
WebUI.verifyElementText(css('#result-city'), 'Da Nang')
WebUI.verifyElementText(css('#result-skills'), 'Katalon Studio, TrueTest')
```

> Trước khi chạy, copy `public/practice-files/sample-image.jpg` vào thư mục `Data Files` của project Katalon. Với mật khẩu thật, dùng `setEncryptedText` và tạo chuỗi mã hóa bằng **Help > Encrypt Text**.

**Data-driven**: tạo `Data Files/form-data.csv` như dưới, gắn vào Test Suite và thay giá trị cứng bằng biến (`fullName`, `age`, `expected`…):

```csv
fullName,email,password,age,expected
Nguyen Van A,a@example.com,Katalon123,25,success
A,a@example.com,Katalon123,25,Full name must be at least 2 characters.
Nguyen Van B,not-an-email,Katalon123,25,Please enter a valid email address.
Nguyen Van C,c@example.com,short,25,Password must be at least 8 characters and contain a number.
Nguyen Van D,d@example.com,Katalon123,17,Age must be between 18 and 99.
```

### 5.2 Alerts (TC_AFW_001–004)

```groovy
WebUI.navigateToUrl(BASE + '/playground/alerts-frames-windows')

WebUI.click(css('#btn-confirm'))
WebUI.verifyAlertPresent(5)
assert WebUI.getAlertText() == 'Do you want to delete this item?'
WebUI.dismissAlert()
WebUI.verifyElementText(css('#alert-result'), 'You clicked: Cancel')

WebUI.click(css('#btn-prompt'))
WebUI.setAlertText('Katalon')
WebUI.acceptAlert()
WebUI.verifyElementText(css('#alert-result'), 'You entered: Katalon')

WebUI.click(css('#btn-delayed-alert'))
WebUI.waitForAlert(5)          // không dùng WebUI.delay(3)
WebUI.acceptAlert()
WebUI.verifyElementText(css('#alert-result'), 'You closed the delayed alert')
```

### 5.3 iFrame và iframe lồng nhau (TC_AFW_008–010)

```groovy
WebUI.switchToFrame(css('#frame-simple'), 5)
WebUI.setText(css('#frame-name'), 'Dang')
WebUI.click(css('#frame-submit'))
WebUI.verifyElementText(css('#frame-greeting'), 'Hello, Dang!')
WebUI.switchToDefaultContent()

WebUI.switchToFrame(css('#frame-outer'), 5)
WebUI.switchToFrame(css('#frame-inner'), 5)
WebUI.click(css('#inner-checkbox'))
WebUI.verifyElementText(css('#inner-status'), 'Checked')
WebUI.switchToDefaultContent()

// iframe không có id: tìm theo title
WebUI.switchToFrame(css("iframe[title='Rich text editor']"), 5)
WebUI.click(css('#editor-body'))
WebUI.sendKeys(css('#editor-body'), Keys.chord(Keys.CONTROL, 'a'))   // Mac: Keys.COMMAND
WebUI.sendKeys(css('#editor-body'), 'Written by Katalon')
WebUI.verifyElementText(css('#editor-body'), 'Written by Katalon')
WebUI.switchToDefaultContent()
```

Cách "chuẩn Katalon" khi dùng Object Repository: trong test object `inner-checkbox`, tick **Have parent iframe** và chọn object `frame-inner`. Object `frame-inner` lại có parent là `frame-outer`. Khi đó Katalon tự chuyển frame, không cần gọi `switchToFrame`.

### 5.4 Tab / cửa sổ mới (TC_AFW_007)

```groovy
WebUI.click(css('#link-new-tab'))
WebUI.switchToWindowIndex(1)
WebUI.verifyElementText(css('#child-heading'), 'This is a new window')
WebUI.verifyTextPresent('Opened from: tab', false)
WebUI.closeWindowIndex(1)
WebUI.switchToWindowIndex(0)

WebUI.click(css('#btn-new-window'))
WebUI.switchToWindowTitle('Child Window | Test Playground')
WebUI.setText(css('#child-input'), 'hi')
WebUI.click(css('#child-echo'))
WebUI.verifyElementText(css('#child-echo-result'), 'Child window says: hi')
WebUI.closeWindowTitle('Child Window | Test Playground')
WebUI.switchToWindowIndex(0)
```

### 5.5 Waits (TC_WAIT_002, 007, 009)

```groovy
WebUI.navigateToUrl(BASE + '/playground/waits')

WebUI.verifyElementNotPresent(css('#finish-b'), 1)
WebUI.click(css('#btn-start-b'))
WebUI.waitForElementVisible(css('#finish-b'), 10)
WebUI.verifyElementText(css('#finish-b'), 'Hello World!')

WebUI.click(css('#btn-progress-start'))
WebUI.waitForElementAttributeValue(css('#progress-bar'), 'aria-valuenow', '100', 20)
WebUI.verifyElementText(css('#progress-message'), 'Download complete!')

WebUI.click(css('#btn-show-flash'))
WebUI.verifyElementText(css('#flash-message'), 'Your changes have been saved')
WebUI.waitForElementNotPresent(css('#flash-message'), 5)

WebUI.selectOptionByValue(css('#api-mode'), 'fail', false)
WebUI.click(css('#btn-fetch-user'))
WebUI.waitForElementVisible(css('#api-error'), 5)
```

> `waitFor…` trả về `true/false` và **không làm fail test**. Hãy theo sau bằng một `verify…`, hoặc viết `assert WebUI.waitForElementVisible(...)`.

### 5.6 Bảng (TC_TBL_004, 006)

```groovy
WebUI.navigateToUrl(BASE + '/playground/tables')

// Sort Total giảm dần rồi kiểm tra
WebUI.click(css("button[data-sort-key='total']"))
WebUI.click(css("button[data-sort-key='total']"))
WebUI.verifyElementAttributeValue(xpath("//th[.//button[@data-sort-key='total']]"), 'aria-sort', 'descending', 5)

List<WebElement> cells = WebUI.findWebElements(css('#orders-table tbody tr td:nth-child(6)'), 5)
List<Double> totals = cells.collect { it.getText().replace('$', '') as Double }
assert totals == totals.sort(false).reverse()

// Xóa 1 dòng theo Order ID
WebUI.click(css("button[data-sort-key='id']"))    // về Order ID tăng dần
String orderId = 'ORD-1005'
WebUI.click(xpath("//table[@id='orders-table']//tr[td[normalize-space()='${orderId}']]//button[normalize-space()='Delete']"))
WebUI.acceptAlert()
WebUI.verifyElementNotPresent(css("tr[data-order-id='${orderId}']"), 3)
WebUI.verifyElementText(css('#table-message'), "Order ${orderId} was deleted")
```

Thứ tự cột trong `#orders-table`: 1 checkbox, 2 Order ID, 3 Customer, 4 Date, 5 Status, 6 Total, 7 Actions.

### 5.7 Kéo thả (TC_MK_004, 005)

```groovy
WebUI.navigateToUrl(BASE + '/playground/mouse-keyboard')

// Mouse events: keyword có sẵn chạy được
WebUI.dragAndDropToObject(css('#draggable'), css('#droppable'))
WebUI.verifyElementText(css('#droppable'), 'Dropped!')

// HTML5 draggable: keyword thường KHÔNG chạy được, phải tự phát sự kiện bằng JavaScript
String dnd = '''
const src = arguments[0], dst = arguments[1];
const dt = new DataTransfer();
const fire = (el, type) => el.dispatchEvent(new DragEvent(type, {bubbles: true, cancelable: true, dataTransfer: dt}));
fire(src, 'dragstart'); fire(dst, 'dragenter'); fire(dst, 'dragover'); fire(dst, 'drop'); fire(src, 'dragend');
'''
WebElement card = WebUI.findWebElement(css("[data-card='Write test cases']"), 5)
WebElement done = WebUI.findWebElement(css('#kanban-done'), 5)
WebUI.executeJavaScript(dnd, Arrays.asList(card, done))
WebUI.verifyElementPresent(xpath("//div[@id='kanban-done']//div[@data-card='Write test cases']"), 3)
```

### 5.8 Hover, phím, slider (TC_MK_001, 006–008)

```groovy
WebUI.mouseOver(css('#hover-menu-trigger'))
WebUI.waitForElementVisible(css('#hover-menu'), 3)
WebUI.mouseOver(css('#hover-electronics'))
WebUI.click(xpath("//ul[@id='hover-submenu']//button[normalize-space()='Phones']"))
WebUI.verifyElementText(css('#hover-menu-result'), 'You selected: Electronics > Phones')

WebUI.sendKeys(css('#key-input'), Keys.chord(Keys.ENTER))
WebUI.verifyElementText(css('#key-result'), 'You pressed: Enter')
WebUI.sendKeys(css('#key-input'), Keys.chord(Keys.CONTROL, 'a'))
WebUI.verifyElementText(css('#key-result'), 'You pressed: Control + A')

WebUI.sendKeys(css('body'), Keys.chord(Keys.CONTROL, 'k'))
WebUI.verifyElementVisible(css('#shortcut-panel'))
WebUI.sendKeys(css('body'), Keys.chord(Keys.ESCAPE))
WebUI.verifyElementNotPresent(css('#shortcut-panel'), 2)

WebUI.sendKeys(css('#native-slider'), Keys.chord(Keys.ARROW_RIGHT, Keys.ARROW_RIGHT))
WebUI.verifyElementText(css('#native-slider-value'), '52')
WebUI.dragAndDropByOffset(css('#custom-slider-handle'), 60, 0)
println WebUI.getAttribute(css('#custom-slider-handle'), 'aria-valuenow')

WebUI.scrollToElement(css('#scroll-item-42'), 5)
WebUI.click(css('#btn-claim'))
WebUI.verifyElementText(css('#scroll-result'), 'You claimed item 42')
```

> Bootstrap 5 bật `scroll-behavior: smooth`: sau lệnh cuộn, trang còn trượt thêm một lúc nên element có thể chưa đứng yên. Nếu click hoặc kéo thả bị trượt, hãy `waitForElementClickable` trước, hoặc cuộn tức thì bằng
> `WebUI.executeJavaScript("arguments[0].scrollIntoView({behavior: 'instant', block: 'center'})", Arrays.asList(WebUI.findWebElement(obj, 5)))`.

### 5.9 Widgets (TC_WG_003–005)

```groovy
WebUI.navigateToUrl(BASE + '/playground/widgets')

WebUI.click(css('#size-dropdown-toggle'))
WebUI.click(css("#size-listbox li[data-value='L']"))
WebUI.verifyElementText(css('#size-result'), 'Selected size: L')

WebUI.setText(css('#autocomplete-input'), 'an')
WebUI.waitForElementVisible(css('#autocomplete-list'), 5)
assert WebUI.findWebElements(css('#autocomplete-list li'), 5).size() == 8
WebUI.click(xpath("//ul[@id='autocomplete-list']/li[normalize-space(.)='Japan']"))
WebUI.verifyElementText(css('#autocomplete-result'), 'You selected: Japan')

Calendar c = Calendar.getInstance()
c.add(Calendar.MONTH, 2)
c.set(Calendar.DAY_OF_MONTH, 15)
String target = c.format('yyyy-MM-dd')
WebUI.click(css('#datepicker-input'))
WebUI.click(css('#dp-next'))
WebUI.click(css('#dp-next'))
WebUI.click(css("button[data-date='${target}']"))
WebUI.verifyElementAttributeValue(css('#datepicker-input'), 'value', target, 5)
```

### 5.10 Shadow DOM (TC_TL_006)

```groovy
WebUI.navigateToUrl(BASE + '/playground/tricky-locators')

TestObject host = css('#shadow-host')
TestObject input = css('#shadow-input')
input.setParentObject(host)
input.setParentObjectShadowRoot(true)
TestObject button = css('#shadow-button')
button.setParentObject(host)
button.setParentObjectShadowRoot(true)
TestObject result = css('#shadow-result')
result.setParentObject(host)
result.setParentObjectShadowRoot(true)

WebUI.setText(input, 'hello')
WebUI.click(button)
WebUI.verifyElementText(result, 'Shadow says: hello')

// Shadow root lồng: host → #shadow-inner-host → checkbox
TestObject innerHost = css('#shadow-inner-host')
innerHost.setParentObject(host)
innerHost.setParentObjectShadowRoot(true)
TestObject nestedBox = css('#nested-shadow-checkbox')
nestedBox.setParentObject(innerHost)
nestedBox.setParentObjectShadowRoot(true)
WebUI.click(nestedBox)

// Cách khác: đọc bằng JavaScript
String status = WebUI.executeJavaScript(
    "return document.querySelector('#shadow-host').shadowRoot.querySelector('#shadow-inner-host').shadowRoot.querySelector('#nested-shadow-status').textContent",
    null)
assert status == 'Checked'
```

Trong Object Repository: mở test object, mục **Shadow Root Parent** chọn object host. Locator bên trong shadow root phải là **CSS**, XPath không đi vào shadow root được. Shadow root **closed** (`#closed-shadow-host`) không truy cập được bằng locator. Đó là lúc nói chuyện với dev để thêm hook test, hoặc dùng `clickOffset` theo tọa độ.

### 5.11 Element bị che, stale, cookie (TC_TL_005, 008, 009)

```groovy
// Bị overlay che: click thường fail → thử JS click
WebUI.click(css('#btn-covered'), FailureHandling.OPTIONAL)   // fail: element click intercepted
WebElement covered = WebUI.findWebElement(css('#btn-covered'), 5)
WebUI.executeJavaScript('arguments[0].click()', Arrays.asList(covered))   // hoặc WebUI.enhancedClick
WebUI.verifyElementText(css('#covered-result'), 'You clicked the covered button')

// Stale element
def driver = DriverFactory.getWebDriver()
WebElement watch = driver.findElement(By.xpath("//li[@data-symbol='KTL']//button"))
WebUI.click(css('#btn-refresh-prices'))
try {
    watch.click()
    assert false : 'Expected a stale element'
} catch (StaleElementReferenceException e) {
    println 'Stale as expected, finding it again'
    driver.findElement(By.xpath("//li[@data-symbol='KTL']//button")).click()
}

// Cookie và storage
WebUI.click(css('#btn-set-cookie'))
WebUI.click(css('#btn-set-local'))
assert driver.manage().getCookieNamed('pg_session').getValue() == 'katalon-truetest'
assert WebUI.executeJavaScript("return localStorage.getItem('pg_theme')", null) == 'dark'
WebUI.deleteAllCookies()
```

---

## 6. Luyện TrueTest

TrueTest dùng traffic agent (script `traffic-agent.min.js` trong `public/index.html`) để ghi lại thao tác của người dùng thật trên bản deploy. Sau đó nó gom các phiên thành **user journey** và sinh test case để bạn xem lại, chạy và chỉnh sửa. Playground giúp bạn tạo traffic có chủ đích và so sánh kết quả với test case tự viết.

### 6.1 Chuẩn bị

1. Deploy bản mới (Vercel). Playground nằm cùng app nên agent có mặt trên mọi trang `/playground/*`.
2. Luyện trên **domain đã cấu hình trong TrueTest** (`ecom-react-clone-eight.vercel.app`). Theo `truetest-config-403-report.md`, phía server kiểm tra origin của request với domain của AUT, nên traffic từ `localhost` nhiều khả năng không được ghi nhận.
3. Mở DevTools > Network, lọc `kip.katalon.com`: request `/config` trả **200** nghĩa là agent đang chạy.
4. Lưu ý: các trang trong iframe (`/practice-frames/*.html`) **không** có agent. Đó cũng là một bài học về giới hạn ghi nhận.

### 6.2 Kịch bản tạo traffic

Mỗi journey làm **3–5 lần**, đúng thứ tự bước, có thể đổi dữ liệu. Lặp lại giúp TrueTest gom thành một journey rõ ràng.

| Journey | Các bước |
|---|---|
| J1 Mua hàng | Home → Products → lọc "Electronics" → Buy Now 1 sản phẩm → Add to Cart → Cart → Login (`demo@example.com` / `demo123`) → Checkout → Place Order |
| J2 Đăng ký form | Playground → Form Elements → điền đủ → Submit → Reset |
| J3 Form lỗi | Form Elements → Submit trống → sửa từng lỗi → Submit |
| J4 Quản lý đơn | Web Tables → Search "Carol" → Status Delivered → View 1 đơn → Delete (OK) |
| J5 Wizard | UI Widgets → Wizard 3 bước → Place order |
| J6 Tương tác khó | Alerts (confirm/prompt) → Mouse & Keyboard (hover menu, kéo thả, Ctrl+K) → Tricky Locators (shadow DOM, SVG) |

### 6.3 Bài tập so sánh

Sau khi TrueTest sinh test case, điền bảng sau cho từng journey:

| Câu hỏi | Ghi chú của bạn |
|---|---|
| TrueTest có nhận ra journey này không? Gom đúng các phiên không? | |
| Các bước sinh ra có khớp test case bạn viết ở mục 4 không? Thiếu bước nào? | |
| Locator TrueTest chọn là gì? Có bền không (id, text, hay XPath dài)? | |
| Có assertion (kiểm tra kết quả) không, hay chỉ có thao tác? Bạn cần thêm verify nào? | |
| Element nào ghi nhận kém: alert, iframe, tab mới, shadow DOM, kéo thả HTML5, phím tắt? | |
| Chạy lại test sinh ra: pass hay fail? Nếu fail, do wait, do dữ liệu ngẫu nhiên hay do locator? | |

Sau đó mở test case sinh ra trong Katalon Studio (nếu xuất được), sửa theo kinh nghiệm ở mục 2 và 5, rồi chạy lại.

### 6.4 Những điểm cố tình gây khó cho test tự động

Hãy để ý cách TrueTest và Katalon xử lý các điểm này:

- **Dữ liệu ngẫu nhiên**: thời gian chờ ngẫu nhiên (Waits mục 1B, 5), API random fail, order id wizard, id động.
- **Nội dung tự chạy**: carousel auto play, bảng giá auto refresh.
- **Element giống nhau**: 4 nút "Add to cart", nút View/Delete trong mỗi dòng bảng.
- **Không phải element chuẩn**: dropdown tự làm, slider div, contenteditable, span làm nút.

---

## 7. Lộ trình gợi ý 4 tuần

| Tuần | Mục tiêu | Việc làm |
|---|---|---|
| 1 | Nền tảng | Viết test case cho Form + Buttons (mục 4.1–4.2). Dùng Record Web rồi sửa locator. Học Object Repository, Spy Web, `verify…` |
| 2 | Đồng bộ & ngữ cảnh | Waits, Alerts/Frames/Windows, Tables. Bỏ hẳn `WebUI.delay`. Tạo Test Suite, chạy Chrome + Firefox |
| 3 | Nâng cao | Mouse & Keyboard, Widgets, Tricky Locators. Viết Custom Keyword (ví dụ `dragAndDropHtml5`, `getTableColumn`). Data-driven với CSV. Thử Self-healing |
| 4 | TrueTest | Deploy, chạy các journey ở 6.2, so sánh theo 6.3. Sửa test sinh ra, gom vào Test Suite và chạy định kỳ |

Chúc bạn luyện tốt!
