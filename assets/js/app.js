(() => {
  if (/\bZipooAndroid\/\d+(?:\.\d+)?\b/.test(navigator.userAgent || "")) {
    document.documentElement.classList.add("is-zipoo-android-webview");
  }
})();

const DEFAULT_LANGUAGE = "en";
const LOCALE_VERSION = "21";
const SUPPORTED_LANGUAGES = ["en", "sw"];
const TRANSLATION_CACHE = {};
const REGISTER_DRAFT_COOKIE = "zipoo_register_draft";
const AUTO_SW_TRANSLATIONS = {
  "Edit profile": "Hariri wasifu",
  "Theme": "Mandhari",
  "Light": "Mwanga",
  "Dark": "Giza",
  "System": "Mfumo",
  "Account": "Akaunti",
  "Finance": "Fedha",
  "Laundry": "Dobi",
  "Preferences": "Mapendeleo",
  "Team": "Timu",
  "Profile": "Wasifu",
  "My business": "Biashara yangu",
  "Billing & SMS Wallet": "Malipo na Pochi ya SMS",
  "Change plan": "Badili kifurushi",
  "Pay with Lipa Namba": "Lipa kwa Lipa Namba",
  "Tap anywhere to close": "Gusa popote kufunga",
  "What you pay for": "Unacholipia",
  "Payment history": "Historia ya malipo",
  "Notifications": "Arifa",
  "Language": "Lugha",
  "System users": "Watumiaji wa mfumo",
  "Roles & Permissions": "Majukumu na Ruhusa",
  "Help center": "Kituo cha msaada",
  "Back to dashboard": "Rudi kwenye dashibodi",
  "Back to settings": "Rudi kwenye mipangilio",
  "Close": "Funga",
  "Notice": "Taarifa",
  "OK": "Sawa",
  "Cancel": "Ghairi",
  "Confirm": "Thibitisha",
  "Save": "Hifadhi",
  "Saved.": "Imehifadhiwa.",
  "Saving...": "Inahifadhi...",
  "Delete": "Futa",
  "Edit": "Hariri",
  "View": "Tazama",
  "Remove": "Ondoa",
  "Update": "Sasisha",
  "Add": "Ongeza",
  "Search": "Tafuta",
  "Loading...": "Inapakia...",
  "No records yet.": "Hakuna taarifa bado.",
  "No items found.": "Hakuna bidhaa zilizopatikana.",
  "No notes": "Hakuna maelezo",
  "No owner": "Hakuna mmiliki",
  "Business": "Biashara",
  "Owner": "Mmiliki",
  "Plan": "Mpango",
  "Users": "Watumiaji",
  "Items": "Bidhaa",
  "Sales": "Mauzo",
  "Location": "Eneo",
  "Stock": "Stoku",
  "Cash": "Taslimu",
  "Credit": "Mkopo",
  "Today": "Leo",
  "This month": "Mwezi huu",
  "Email": "Barua pepe",
  "Phone": "Simu",
  "Address": "Anwani",
  "Notes": "Maelezo",
  "Status": "Hali",
  "Active": "Hai",
  "Inactive": "Haifanyi kazi",
  "Settings": "Mipangilio",
  "Dashboard": "Dashibodi",
  "Business overview": "Muhtasari wa biashara",
  "Today's Sales": "Mauzo ya Leo",
  "Customers": "Wateja",
  "Suppliers": "Wasambazaji",
  "Stock Items": "Bidhaa za stoku",
  "Sales": "Mauzo",
  "Open point of sale": "Fungua sehemu ya mauzo",
  "Sales Today": "Mauzo ya Leo",
  "Transactions": "Miamala",
  "Payments Due": "Malipo Yanayodaiwa",
  "Sales This Month": "Mauzo ya Mwezi Huu",
  "Ring up a sale at the counter": "Rekodi mauzo ya dukani",
  "Invoices": "Ankara",
  "Create & track customer invoices": "Tengeneza na fuatilia ankara za wateja",
  "0 invoices": "Ankara 0",
  "Sales History": "Historia ya Mauzo",
  "Past POS sales by date": "Mauzo ya POS yaliyopita kwa tarehe",
  "Debts": "Madeni",
  "Unpaid sales, invoices, laundry and rent": "Mauzo, ankara, dobi na kodi ambazo hazijalipwa",
  "Nobody owes you money.": "Hakuna anayedaiwa.",
  "Unpaid": "Hazijalipwa",
  "Sales this month by business type": "Mauzo ya mwezi huu kwa aina ya biashara",
  "By business type": "Kwa aina ya biashara",
  "Counter sales": "Mauzo ya dukani",
  "Low stock": "Stoku ndogo",
  "Low stock, stock value, and product/service counts.": "Stoku ndogo, thamani ya stoku na idadi ya bidhaa na huduma.",
  "Supplier purchases, received stock, and purchase history.": "Manunuzi kwa wasambazaji, stoku iliyopokelewa na historia ya manunuzi.",
  "Purchasing": "Manunuzi",
  "Shifts": "Zamu",
  "Cashier shifts, opening cash, closing cash, and variance.": "Zamu za wahudumu, fedha za kufungua, za kufunga na tofauti.",
  "Report areas": "Aina za ripoti",
  "Unable to load reports.": "Imeshindikana kupakia ripoti.",
  "Sales this month": "Mauzo ya mwezi huu",
  "Expenses this month": "Matumizi ya mwezi huu",
  "Outstanding credit": "Madeni yanayodaiwa",
  "Sales Report": "Ripoti ya Mauzo",
  "Daily, weekly, monthly, yearly sales and transaction trends.": "Mauzo na miamala ya siku, wiki, mwezi na mwaka.",
  "Profit Report": "Ripoti ya Faida",
  "Sales less expenses, with stock cost support as product costs mature.": "Mauzo ukitoa matumizi.",
  "Expenses Report": "Ripoti ya Matumizi",
  "Expense totals by date, category, and account.": "Jumla ya matumizi kwa tarehe, aina na akaunti.",
  "Stock Report": "Ripoti ya Stoku",
  "Customer Credit": "Madeni ya Wateja",
  "Cash Flow": "Mtiririko wa Fedha",
  "Money in, money out, bank and cash movement.": "Fedha zinazoingia na kutoka, benki na taslimu.",
  "Purchasing Report": "Ripoti ya Manunuzi",
  "Shift Report": "Ripoti ya Zamu",
  "Real Estate Report": "Ripoti ya Majengo",
  "Rent": "Kodi",
  "Sales and invoices": "Mauzo na ankara",
  "Buying & Selling": "Ununuzi na Mauzo",
  "Buying & Selling Report": "Ripoti ya Ununuzi na Mauzo",
  "Goods sold and bought this month, and what customers still owe.": "Bidhaa zilizouzwa na kununuliwa mwezi huu, na kiasi ambacho wateja bado wanadaiwa.",
  "Laundry Report": "Ripoti ya Dobi",
  "Laundry orders this month and what customers still owe.": "Oda za dobi za mwezi huu na kiasi ambacho wateja bado wanadaiwa.",
  "Rent received this month and what tenants still owe.": "Kodi iliyopokelewa mwezi huu na kiasi ambacho wapangaji bado wanadaiwa.",
  "Unpaid counter sales, invoices, laundry orders and rent.": "Mauzo, ankara, oda za dobi na kodi ambazo hazijalipwa.",
  "Unpaid Pay Later POS sales": "Mauzo ya POS ya lipa baadaye yasiyolipwa",
  "0 debts": "Madeni 0",
  "Shift": "Zamu",
  "Open & close the till": "Fungua na funga droo ya fedha",
  "Closed": "Imefungwa",
  "Sales performance & insights": "Takwimu na mwenendo wa mauzo",
  "Point of Sale": "Sehemu ya Mauzo",
  "Exit full screen": "Ondoka skrini nzima",
  "Back": "Rudi",
  "Change": "Badilisha",
  "Search products by name, SKU or barcode...": "Tafuta bidhaa kwa jina, SKU au barcode...",
  "Item": "Bidhaa",
  "Action": "Kitendo",
  "Cart is empty": "Kikapu hakina bidhaa",
  "Add a product or service to start this sale.": "Ongeza bidhaa au huduma kuanza mauzo haya.",
  "Open Product/Service": "Fungua Bidhaa/Huduma",
  "Product/Service": "Bidhaa/Huduma",
  "No products match your search.": "Hakuna bidhaa zinazolingana na utafutaji wako.",
  "Grand Total": "Jumla Kuu",
  "Clear": "Futa",
  "Checkout": "Malipo",
  "Select Customer": "Chagua Mteja",
  "Change customer": "Badilisha mteja",
  "Scan QR code or barcode": "Skani QR au barcode",
  "Customer": "Mteja",
  "Search customer": "Tafuta mteja",
  "Search by name or phone": "Tafuta kwa jina au simu",
  "Full Name": "Jina Kamili",
  "Name": "Jina",
  "Product": "Bidhaa",
  "Service": "Huduma",
  "Selling Price": "Bei ya Kuuza",
  "+ New product/service": "+ Bidhaa/huduma mpya",
  "New product/service": "Bidhaa/huduma mpya",
  "Quantity in stock": "Idadi iliyopo stoku",
  "Save and add to sale": "Hifadhi na uongeze kwenye mauzo",
  "TIN (optional)": "TIN (si lazima)",
  "+ Add new customer": "+ Ongeza mteja mpya",
  "Save and select": "Hifadhi na uchague",
  "No customers match your search.": "Hakuna mteja anayelingana na utafutaji wako.",
  "No invoices match your search or filters.": "Hakuna ankara inayolingana na utafutaji au vichujio vyako.",
  "Filters": "Vichujio",
  "Use Customer": "Tumia Mteja",
  "COMPLETE SALE": "KAMILISHA MAUZO",
  "Payment": "Malipo",
  "TOTAL DUE": "JUMLA YA KULIPA",
  "Change": "Chenji",
  "CASH": "TASLIMU",
  "BANK": "BENKI",
  "PAY LATER": "LIPA BAADAYE",
  "RECEIVED": "IMEPOKELEWA",
  "Backspace": "Futa nyuma",
  "Sale Completed": "Mauzo Yamekamilika",
  "Paid": "Imelipwa",
  "Print Receipt": "Chapisha Risiti",
  "Receipt": "Risiti",
  "Rent receipt": "Risiti ya Kodi",
  "Download PDF": "Pakua PDF",
  "Download Excel": "Pakua Excel",
  "New Sale": "Mauzo Mapya",
  "Start Shift": "Anza Zamu",
  "Count the cash in the drawer to open the till.": "Hesabu fedha kwenye droo ili kufungua zamu.",
  "Opening Cash Balance": "Salio la Mwanzo la Taslimu",
  "Counted Closing Cash": "Fedha Taslimu Zilizohesabiwa",
  "Expected Cash": "Taslimu Inayotarajiwa",
  "Counted Cash": "Taslimu Iliyohesabiwa",
  "Opening cash": "Taslimu ya kuanzia",
  "Wallet cash added": "Taslimu ya pochi iliyoongezwa",
  "Expected cash": "Taslimu inayotarajiwa",
  "Variance": "Tofauti",
  "Close Shift": "Funga Zamu",
  "Available funds": "Fedha zilizopo",
  "Cash sales": "Mauzo ya taslimu",
  "Counted Cash in Drawer": "Taslimu Iliyohesabiwa kwenye Droo",
  "Shift Closed Successfully": "Zamu Imefungwa Kikamilifu",
  "Total Shift Sales": "Jumla ya Mauzo ya Zamu",
  "Cash Sales": "Mauzo ya Taslimu",
  "Send PDF Report via Email": "Tuma Ripoti ya PDF kwa Barua Pepe",
  "Enter recipient email...": "Weka barua pepe ya mpokeaji...",
  "Send": "Tuma",
  "Done": "Imekamilika",
  "0 sales": "Mauzo 0",
  "No sales in this period.": "Hakuna mauzo kwenye kipindi hiki.",
  "Recent Shifts": "Zamu za Karibuni",
  "No shifts recorded yet.": "Hakuna zamu zilizorekodiwa bado.",
  "Pay Later Sales": "Mauzo ya Lipa Baadaye",
  "No unpaid Pay Later sales.": "Hakuna mauzo ya lipa baadaye yasiyolipwa.",
  "Shift Sales": "Mauzo ya Zamu",
  "Sold Items": "Bidhaa Zilizouzwa",
  "New invoice": "Ankara mpya",
  "Total Invoices": "Jumla ya Ankara",
  "Sent / Due": "Zilizotumwa / Zinazodaiwa",
  "Outstanding": "Deni Lililobaki",
  "All": "Zote",
  "Draft": "Rasimu",
  "Sent": "Imetumwa",
  "Overdue": "Imechelewa",
  "Search by invoice number or customer...": "Tafuta kwa namba ya ankara au mteja...",
  "No invoices yet": "Hakuna ankara bado",
  "Create an invoice to bill a customer and track payment.": "Tengeneza ankara kumdai mteja na kufuatilia malipo.",
  "New Invoice": "Ankara Mpya",
  "Sales Reports": "Ripoti za Mauzo",
  "This Year": "Mwaka Huu",
  "Total Sales": "Jumla ya Mauzo",
  "Avg. Sale": "Wastani wa Mauzo",
  "Items Sold": "Bidhaa Zilizouzwa",
  "No sales data yet": "Hakuna data ya mauzo bado",
  "Reports will populate here once you start recording sales.": "Ripoti zitaonekana hapa ukianza kurekodi mauzo.",
  "Invoice Items": "Bidhaa za Ankara",
  "Add Item": "Ongeza Bidhaa",
  "Subtotal:": "Jumla ndogo:",
  "Discount:": "Punguzo:",
  "Total:": "Jumla:",
  "Optional notes for the customer...": "Maelezo ya hiari kwa mteja...",
  "Save Invoice": "Hifadhi Ankara",
  "Invoice": "Ankara",
  "Issue Date": "Tarehe ya Kutoa",
  "Due Date": "Tarehe ya Mwisho",
  "Phone:": "Simu:",
  "Email:": "Barua pepe:",
  "Subtotal": "Jumla ndogo",
  "Discount": "Punguzo",
  "Tax": "Kodi",
  "Payment History": "Historia ya Malipo",
  "Mark as Sent": "Weka kama Imetumwa",
  "Mark as Paid": "Weka kama Imelipwa",
  "Download Invoice PDF": "Pakua Ankara PDF",
  "Edit Invoice": "Hariri Ankara",
  "Cancel Invoice": "Ghairi Ankara",
  "Reactivate Invoice": "Rejesha Ankara",
  "Delete Invoice": "Futa Ankara",
  "Receive Payment": "Pokea Malipo",
  "Balance: TZS 0": "Salio: TZS 0",
  "Amount": "Kiasi",
  "Payment Goes To": "Malipo Yaende Kwenye",
  "Save Payment": "Hifadhi Malipo",
  "Expenses": "Matumizi",
  "Outstanding Credit": "Madeni ya Wateja",
  "Pay Later Debts": "Madeni ya Lipa Baadaye",
  "Low Stock": "Stoku Ndogo",
  "Products": "Bidhaa",
  "Re-order recommended": "Inashauriwa kuagiza tena",
  "Counter POS Till": "Kaunta ya POS Till",
  "Shift active • Cash drawer open": "Zamu ipo hewani • Droo ya fedha imefunguliwa",
  "New Sale →": "Mauzo Mapya →",
  "Recent Sales": "Mauzo ya Hivi Karibuni",
  "POS Sales Stream": "Mtiririko wa Mauzo",
  "Live": "Moja kwa moja",
  "Yesterday": "Jana",
  "This Week": "Wiki Hii",
  "This Month": "Mwezi Huu",
  "0 sales recorded": "Mauzo 0 yamerekodiwa",
  "0 expenses this month": "Matumizi 0 mwezi huu",
  "0 customers due": "Wateja 0 wanadaiwa",
  "Home": "Nyumbani",
  "Invoice": "Ankara",
  "Invoices": "Ankara",
  "invoices": "ankara",
  "Payments Due": "Malipo Yanayodaiwa",
  "Total Invoices": "Jumla ya Ankara",
  "Sent / Due": "Zilizotumwa / Zinazodaiwa",
  "Outstanding": "Deni Lililobaki",
  "0 invoices": "Ankara 0",
  "No invoices yet": "Hakuna ankara bado",
  "No invoices yet.": "Hakuna ankara bado.",
  "New invoice": "Ankara mpya",
  "New Invoice": "Ankara Mpya",
  "Invoice Items": "Bidhaa za Ankara",
  "Create & track customer invoices": "Tengeneza na fuatilia ankara za wateja",
  "Create an invoice to bill a customer and track payment.": "Tengeneza ankara kumtoza mteja na kufuatilia malipo.",
  "Search by invoice number or customer...": "Tafuta kwa namba ya ankara au mteja...",
  "Customer Sales Receipts & Invoices": "Risiti za Mauzo ya Wateja na Ankara",
  "Receipt / Invoice Footer Note": "Ujumbe wa Chini wa Risiti / Ankara",
  "Save Invoice": "Hifadhi Ankara",
  "Edit Invoice": "Hariri Ankara",
  "Download Invoice PDF": "Pakua PDF ya Ankara",
  "Cancel Invoice": "Ghairi Ankara",
  "Reactivate Invoice": "Washa Tena Ankara",
  "Delete Invoice": "Futa Ankara",
  "Mark as Sent": "Weka Imetumwa",
  "Mark as Paid": "Weka Imelipwa",
  "Receive Payment": "Pokea Malipo",
  "Payment History": "Historia ya Malipo",
  "Issue Date": "Tarehe ya Kutolewa",
  "Due Date": "Tarehe ya Malipo",
  "Invoice Saved": "Ankara Imehifadhiwa",
  "Invoice saved successfully.": "Ankara imehifadhiwa vizuri.",
  "Invoice Sent": "Ankara Imetumwa",
  "Invoice marked as sent.": "Ankara imewekwa kuwa imetumwa.",
  "Invoice Paid": "Ankara Imelipwa",
  "Invoice marked as paid.": "Ankara imewekwa kuwa imelipwa.",
  "Invoice Cancelled": "Ankara Imeghairiwa",
  "Invoice has been cancelled.": "Ankara imeghairiwa.",
  "Invoice Reactivated": "Ankara Imewashwa Tena",
  "Invoice is back to Draft.": "Ankara imerudishwa kwenye Rasimu.",
  "Could not load invoice.": "Imeshindikana kupakia ankara.",
  "Failed to save invoice.": "Imeshindikana kuhifadhi ankara.",
  "Failed to delete invoice.": "Imeshindikana kufuta ankara.",
  "Please add at least one product with a quantity.": "Tafadhali ongeza angalau bidhaa moja yenye idadi.",
  "Enter a payment amount.": "Weka kiasi cha malipo.",
  "Choose where the payment goes.": "Chagua mahali malipo yanapoingia.",
  "Services": "Huduma",
  "Support": "Msaada",
  "Main Navigation": "Urambazaji Mkuu",
  "Open shortcuts": "Fungua njia za mkato",
  "Shortcuts": "Njia za mkato",
  "Zipoo Areas": "Maeneo ya Zipoo",
  "Close shortcuts": "Funga njia za mkato",
  "Current serving business:": "Biashara inayohudumiwa sasa:",
  "Bank & Cash": "Benki na Taslimu",
  "Reports": "Ripoti",
  "Logout": "Toka",
  "Zipoo Support": "Msaada wa Zipoo",
  "We are here to help you run your business smoothly.": "Tupo hapa kukusaidia kuendesha biashara yako vizuri.",
  "Chat on WhatsApp": "Ongea WhatsApp",
  "Call Support": "Piga Simu kwa Msaada",
  "Email Us": "Tutumie Barua Pepe",
  "Total": "Jumla",
  "Bank": "Benki",
  "Real Estate": "Majengo",
  "System Users": "Watumiaji wa Mfumo",
  "Supplier Details": "Taarifa za Msambazaji",
  "Add Supplier": "Ongeza Msambazaji",
  "Edit Supplier": "Hariri Msambazaji",
  "Save Supplier": "Hifadhi Msambazaji",
  "Update Supplier": "Sasisha Msambazaji",
  "Edit supplier": "Hariri msambazaji",
  "Delete supplier": "Futa msambazaji",
  "No suppliers found": "Hakuna wasambazaji waliopatikana",
  "Add your first supplier to start tracking their details and purchases.": "Ongeza msambazaji wa kwanza ili uanze kufuatilia taarifa na manunuzi yake.",
  "User Details": "Taarifa za Mtumiaji",
  "Add System User": "Ongeza Mtumiaji wa Mfumo",
  "Edit System User": "Hariri Mtumiaji wa Mfumo",
  "Add User": "Ongeza Mtumiaji",
  "Create User": "Tengeneza Mtumiaji",
  "Update User": "Sasisha Mtumiaji",
  "Edit user": "Hariri mtumiaji",
  "Delete user": "Futa mtumiaji",
  "No team users yet": "Hakuna watumiaji wa timu bado",
  "Add cashiers, managers, or staff members to give them access to this business.": "Ongeza wahudumu, mameneja, au wafanyakazi ili uwape ruhusa ya kufikia biashara hii.",
  "Show advanced": "Onyesha ya ziada",
  "Hide advanced": "Ficha ya ziada",
  "Customer Details": "Taarifa za Mteja",
  "Add Customer": "Ongeza Mteja",
  "Edit Customer": "Hariri Mteja",
  "Save Customer": "Hifadhi Mteja",
  "Update Customer": "Sasisha Mteja",
  "No customers found": "Hakuna wateja waliopatikana",
  "Language Change": "Badilisha Lugha",
  "Language change": "Badilisha lugha",
  "Business Preferences": "Mapendeleo ya Biashara",
  "Save Preferences": "Hifadhi Mapendeleo",
  "SMTP Settings": "Mipangilio ya SMTP",
  "Save SMTP Settings": "Hifadhi Mipangilio ya SMTP",
  "Test SMTP Connection": "Jaribu Muunganisho wa SMTP",
  "Send Test Email": "Tuma Barua Pepe ya Jaribio",
  "SMS Settings (MegaSMS)": "Mipangilio ya SMS (MegaSMS)",
  "Save SMS Settings": "Hifadhi Mipangilio ya SMS",
  "Test MegaSMS Gateway": "Jaribu Lango la MegaSMS",
  "Send Test SMS": "Tuma SMS ya Jaribio",
  "Request Sender ID to MegaSMS": "Omba Sender ID kwa MegaSMS",
  "Your Sender ID Requests": "Maombi Yako ya Sender ID",
  "Submit to MegaSMS": "Wasilisha kwa MegaSMS",
  "English": "Kiingereza",
  "Kiswahili": "Kiswahili",
  "Language Changed": "Lugha Imebadilishwa",
  "Application language updated to English.": "Lugha ya mfumo imebadilishwa kuwa Kiingereza.",
  "System now uses Kiswahili.": "Mfumo sasa unatumia Kiswahili.",
  "Hide password": "Ficha nenosiri",
  "Show password": "Onyesha nenosiri",
  "Select...": "Chagua...",
  "Select region": "Chagua mkoa",
  "Select district": "Chagua wilaya",
  "Select product...": "Chagua bidhaa...",
  "Search suppliers by name, phone...": "Tafuta wasambazaji kwa jina, simu...",
  "Search users by name, phone, email, role...": "Tafuta watumiaji kwa jina, simu, barua pepe, cheo...",
  "Optional notes...": "Maelezo ya hiari...",
  "Taxpayer ID": "Namba ya mlipa kodi",
  "VAT Reg. No.": "Namba ya usajili VAT",
  "Minimum 8 characters": "Angalau herufi 8",
  "Enter new password if changing": "Weka nenosiri jipya kama unabadilisha",
  "Qty": "Idadi",
  "Cost": "Gharama",
  "Price": "Bei",
  "Set default": "Weka chaguo-msingi",
  "Transfer": "Hamisha",
  "Close Shift": "Funga zamu",
  "Start Shift": "Anza zamu",
  "New sale": "Mauzo mapya",
  "No recent POS sales yet.": "Hakuna mauzo ya POS ya hivi karibuni.",
  "Loading sale items...": "Inapakia bidhaa za mauzo...",
  "Could not load sale.": "Imeshindikana kupakia mauzo.",
  "No items found for this sale.": "Hakuna bidhaa kwenye mauzo haya.",
  "Walk-in Customer": "Mteja wa papo hapo",
  "POS Sale": "Mauzo ya POS",
  "Pay Later": "Lipa baadaye",
  "Bank/Card": "Benki/Kadi",
  "Lipa kwa simu": "Lipa kwa simu"
};

const getBasePath = () => {
  const script = document.currentScript || document.querySelector('script[src*="assets/js/app.js"]');
  if (!script) {
    return "/";
  }

  return new URL("../../", script.src).pathname;
};

// Inline monochrome SVG icons (used in place of emoji throughout the app).
const ICONS = {
  box: "M64 160l192-96 192 96-192 96zM64 160v192l192 96 192-96V160M256 256v192",
  bolt: "M288 48L112 304h112l-32 160 176-256H256z",
  clipboard: "M192 72h128v56H192zM320 100h56v340H136V100h56M184 240h144M184 312h144",
  chartColumn: "M96 416V272M224 416V160M352 416V224M448 416H64",
  chartLine: "M64 96v320h384M96 352l112-112 80 80 160-176",
  warehouse: "M64 448V224l192-96 192 96v224M160 448V312h192v136",
  building: "M128 448V80h256v368M192 160h40M280 160h40M192 240h40M280 240h40M192 320h40M280 320h40",
  receipt: "M144 48v416l40-28 40 28 40-28 40 28 40-28 40 28V48zM200 176h112M200 256h112",
  moneyBill: "M48 144h416v224H48zM256 200a56 56 0 100 112 56 56 0 000-112M120 176v160M392 176v160",
  worker: "M256 96a56 56 0 100 112 56 56 0 000-112M120 424c0-75 61-120 136-120s136 45 136 120",
  cart: "M80 112h336l-44 192H160L112 80H48M184 416a28 28 0 100 56 28 28 0 000-56m176 0a28 28 0 100 56 28 28 0 000-56",
  truck: "M48 160h256v160H48zM304 208h80l48 48v64h-128zM160 384a32 32 0 100 64 32 32 0 000-64m192 0a32 32 0 100 64 32 32 0 000-64",
  people: "M176 232a68 68 0 100-136 68 68 0 000 136M56 440c14-76 64-128 120-128s106 52 120 128M344 216a52 52 0 100-104M328 312c44 8 80 48 92 120",
  bank: "M64 192L256 80l192 112M96 192v160M416 192v160M176 192v160M336 192v160M56 416h400",
  mobile: "M160 48h192v416H160zM232 416h48",
  cash: "M48 144h416v224H48zM256 200a56 56 0 100 112 56 56 0 000-112",
  user: "M256 96a64 64 0 100 128 64 64 0 000-128M96 432c0-82 72-128 160-128s160 46 160 128",
  check: "M112 268l96 96 192-224",
  eye: "M48 256s76-128 208-128 208 128 208 128-76 128-208 128S48 256 48 256zM256 200a56 56 0 100 112 56 56 0 000-112",
  close: "M112 112l288 288M400 112L112 400",
};

const svgMarkup = (name, { size = 0, cls = "", style = "" } = {}) => {
  const d = ICONS[name] || ICONS.box;
  const dim = size ? `width:${size}px;height:${size}px;` : "";
  return `<svg class="svg-ico ${cls}" viewBox="0 0 512 512" aria-hidden="true" style="${dim}${style}"><path d="${d}" /></svg>`;
};

// Format a typed numeric amount with thousand separators, keeping an optional decimal part.
const groupThousands = (raw) => {
  let s = String(raw).replace(/[^0-9.]/g, "");
  const dot = s.indexOf(".");
  if (dot !== -1) {
    s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, "");
  }
  let [intPart = "", decPart] = s.split(".");
  intPart = intPart.replace(/^0+(?=\d)/, "");
  const grouped = intPart === "" ? "" : Number(intPart).toLocaleString("en-US");
  if (s.includes(".")) return `${grouped || "0"}.${(decPart || "").slice(0, 2)}`;
  return grouped;
};

// Full-page camera scanner for QR codes and barcodes, shared by every scan button.
// codeScanner.open(use) calls use(text) once with the code it reads. The phone's Back button closes it.
const codeScanner = (() => {
  let dialog = null;
  let stream = null;
  let reader = null;
  let run = 0;
  const say = (en, sw) => { dialog.querySelector("p").textContent = getSavedLanguage() === "sw" ? sw : en; };
  const stop = () => {
    run += 1;
    reader?.reset();
    reader = null;
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    if (dialog?.open) dialog.close();
  };
  const close = () => {
    if (!dialog?.open) return false;
    stop();
    history.back(); // drop the Back step added when it opened
    return true;
  };
  const build = () => {
    const holder = document.createElement("div");
    holder.innerHTML = `<dialog class="code-scanner" aria-labelledby="code-scanner-title">
      <video playsinline muted></video>
      <div class="code-scanner-frame" aria-hidden="true"></div>
      <div class="code-scanner-bar">
        <h2 id="code-scanner-title">Scan QR code or barcode</h2>
        <p role="status"></p>
        <button class="btn btn-primary full" type="button">Cancel</button>
      </div>
    </dialog>`;
    document.body.append(holder);
    dialog = holder.firstElementChild;
    dialog.querySelector("button").addEventListener("click", close);
    dialog.addEventListener("cancel", (event) => { event.preventDefault(); close(); });
    window.addEventListener("popstate", () => { if (dialog.open) stop(); });
  };
  const loadLibrary = () => window.ZXing ? Promise.resolve() : new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${getBasePath()}assets/js/vendor/zxing.min.js`;
    script.onload = resolve;
    script.onerror = () => { script.remove(); reject(new Error("load")); };
    document.head.append(script);
  });
  const open = async (use) => {
    if (!dialog) build();
    if (dialog.open) return;
    const mine = ++run;
    say("Starting the camera...", "Kamera inawashwa...");
    dialog.showModal();
    history.pushState({ codeScanner: true }, "");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
      const camera = navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } } })
        .then((s) => {
          // Closed while the phone was still asking: switch the camera straight off again.
          if (mine !== run) s.getTracks().forEach((track) => track.stop());
          else stream = s;
        });
      await Promise.all([camera, loadLibrary()]);
      if (mine !== run) return;
      const { BarcodeFormat: F, DecodeHintType, BrowserMultiFormatReader } = window.ZXing;
      reader = new BrowserMultiFormatReader(new Map([
        [DecodeHintType.POSSIBLE_FORMATS, [F.QR_CODE, F.EAN_13, F.EAN_8, F.UPC_A, F.UPC_E, F.CODE_128, F.CODE_39]],
        [DecodeHintType.TRY_HARDER, true],
      ]), 150);
      say("Hold the code inside the frame.", "Weka msimbo ndani ya fremu.");
      await reader.decodeFromStream(stream, dialog.querySelector("video"), (result) => {
        if (!result || mine !== run) return;
        navigator.vibrate?.(80);
        close();
        use(result.getText());
      });
    } catch (err) {
      if (mine !== run) return;
      stream?.getTracks().forEach((track) => track.stop());
      if (err?.name === "NotAllowedError") say("The camera is blocked. Allow the camera for Zipoo in your settings, then try again. In the Zipoo Android app, install the latest version first.", "Kamera imezuiwa. Ruhusu kamera kwa Zipoo kwenye mipangilio, kisha jaribu tena. Kwenye app ya Android, sakinisha toleo jipya kwanza.");
      else if (err?.name === "NotFoundError") say("No camera was found on this device.", "Hakuna kamera kwenye kifaa hiki.");
      else say("The scanner could not start. Check your connection and try again.", "Skana haikuweza kuwaka. Angalia mtandao kisha jaribu tena.");
    }
  };
  return { open, close };
})();

// Attach live thousand-separator formatting to a numeric <input>.
const attachThousandsFormatting = (input) => {
  if (!input || input.dataset.thousandsBound === "true") return;
  input.dataset.thousandsBound = "true";
  input.addEventListener("input", () => {
    const start = input.selectionStart;
    const before = input.value;
    input.value = groupThousands(before);
    // Best-effort caret keep when formatting didn't shift length much.
    if (typeof start === "number") {
      const delta = input.value.length - before.length;
      try { input.setSelectionRange(start + delta, start + delta); } catch { /* ignore */ }
    }
  });
};

// Dynamic amount sizing: shrink the font of prominent amounts as the number grows,
// so long TZS values still fit. Driven by the --amount-scale CSS variable.
const AMOUNT_FIT_SELECTOR = ".kpi-val, .amount-fit, [data-amount-fit]";
const fitAmountEl = (el) => {
  const len = (el.textContent || "").trim().length;
  let scale = 1;
  if (len >= 17) scale = 0.58;
  else if (len >= 15) scale = 0.66;
  else if (len >= 13) scale = 0.74;
  else if (len >= 11) scale = 0.82;
  else if (len >= 9) scale = 0.9;
  el.style.setProperty("--amount-scale", String(scale));
};
const fitAmounts = (root) => {
  try { (root || document).querySelectorAll(AMOUNT_FIT_SELECTOR).forEach(fitAmountEl); } catch { /* ignore */ }
};
const initAmountAutosize = () => {
  fitAmounts(document);
  try {
    const obs = new MutationObserver((muts) => {
      for (const m of muts) {
        const node = m.target;
        const el = node && node.nodeType === 3 ? node.parentElement : node;
        const match = el && el.closest ? el.closest(AMOUNT_FIT_SELECTOR) : null;
        if (match) fitAmountEl(match);
        if (m.addedNodes && m.addedNodes.length) {
          m.addedNodes.forEach((n) => { if (n.nodeType === 1) fitAmounts(n); });
        }
      }
    });
    obs.observe(document.body, { subtree: true, childList: true, characterData: true });
  } catch { /* observer unsupported */ }
};

const getSavedLanguage = () => {
  const saved = localStorage.getItem("zipoo.language");
  return SUPPORTED_LANGUAGES.includes(saved) ? saved : DEFAULT_LANGUAGE;
};

const loadTranslations = async (language) => {
  if (TRANSLATION_CACHE[language]) {
    return TRANSLATION_CACHE[language];
  }

  const response = await fetch(`${getBasePath()}locales/${language}.json?v=${LOCALE_VERSION}`);
  if (!response.ok) {
    throw new Error(`Unable to load ${language} translations`);
  }

  const translations = await response.json();
  TRANSLATION_CACHE[language] = translations;
  return translations;
};

const translateAutoText = (value, language) => {
  const text = String(value ?? "");
  if (language !== "sw") return text;
  const trimmed = text.trim();
  if (!trimmed) return text;
  const translated = AUTO_SW_TRANSLATIONS[trimmed];
  if (translated) return text.replace(trimmed, translated);
  const invoicesMatch = trimmed.match(/^(\d+)\s+invoices?$/i);
  if (invoicesMatch) return text.replace(trimmed, `Ankara ${invoicesMatch[1]}`);
  const debtsMatch = trimmed.match(/^(\d+)\s+debts?$/i);
  if (debtsMatch) return text.replace(trimmed, `Madeni ${debtsMatch[1]}`);
  return text;
};

const applyAutoTranslations = (language, root = document.body) => {
  if (!root) return;
  const elementRoot = root.nodeType === Node.ELEMENT_NODE ? root : root.parentElement;
  if (!elementRoot) return;

  const translateElement = (element) => {
    if (!element || element.closest?.("[data-register-flow], script, style, textarea, [contenteditable='true']")) return;
    if (element.childNodes.length === 1 && element.firstChild?.nodeType === Node.TEXT_NODE) {
      if (!element.dataset.i18nAutoText) element.dataset.i18nAutoText = element.textContent;
      element.textContent = translateAutoText(element.dataset.i18nAutoText, language);
    }

    ["placeholder", "aria-label", "title", "value"].forEach((attr) => {
      if (!element.hasAttribute?.(attr)) return;
      // Only a button's value is text. A picker keeps its choice in a hidden input, which must never be put back.
      if (attr === "value" && !element.matches("input[type='button'], input[type='submit'], input[type='reset']")) return;
      const dataKey = `i18nAuto${attr.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase())}`;
      if (!element.dataset[dataKey]) element.dataset[dataKey] = element.getAttribute(attr) || "";
      const translated = translateAutoText(element.dataset[dataKey], language);
      if (element.getAttribute(attr) !== translated) element.setAttribute(attr, translated);
    });
  };

  translateElement(elementRoot);
  elementRoot.querySelectorAll("*").forEach(translateElement);
};

const applyTranslations = (translations, language) => {
  document.documentElement.lang = language;

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (translations[key]) {
      element.textContent = translations[key];
    }
  });

  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.classList.toggle("active", button.dataset.lang === language);
    button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    const key = element.dataset.i18nPlaceholder;
    if (translations[key]) {
      element.setAttribute("placeholder", translations[key]);
    }
  });

  document.querySelectorAll("[data-search-select]").forEach((select) => {
    const value = select.querySelector("[data-search-select-value]")?.value;
    const option = value ? select.querySelector(`[data-search-select-option][data-value="${value}"]`) : null;
    const label = select.querySelector("[data-search-select-label]");
    if (option && label) {
      label.textContent = translations[option.dataset.labelKey] || option.textContent.trim();
    }
  });

  applyAutoTranslations(language);
};

const setLanguage = async (language) => {
  const nextLanguage = SUPPORTED_LANGUAGES.includes(language) ? language : DEFAULT_LANGUAGE;
  const translations = await loadTranslations(nextLanguage);
  localStorage.setItem("zipoo.language", nextLanguage);
  applyTranslations(translations, nextLanguage);
};

const initAutoTranslationObserver = () => {
  try {
    const observer = new MutationObserver((mutations) => {
      const language = getSavedLanguage();
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            applyAutoTranslations(language, node);
          }
        });
        if (mutation.type === "attributes" && mutation.target?.nodeType === Node.ELEMENT_NODE) {
          applyAutoTranslations(language, mutation.target);
        }
      });
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["placeholder", "aria-label", "title", "value"],
    });
  } catch {
    /* MutationObserver is best-effort for older browsers. */
  }
};

const updateConnectionStatus = () => {
  const isOnline = navigator.onLine;
  document.body.classList.toggle("offline", !isOnline);
  const statusLabel = document.querySelector(".status-pill [data-i18n]");
  if (statusLabel) {
    statusLabel.dataset.i18n = isOnline ? "status.online" : "status.offline";
    setLanguage(getSavedLanguage());
  }
};

const registerServiceWorker = () => {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register(`${getBasePath()}service-worker.js`, { scope: getBasePath() }).catch((error) => {
        console.warn("Service worker registration failed", error);
      });
    });
  }
};

const readCookie = (name) => {
  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${name}=`));
  return cookie ? decodeURIComponent(cookie.split("=").slice(1).join("=")) : "";
};

const writeCookie = (name, value, maxAgeDays = 7) => {
  const maxAge = maxAgeDays * 24 * 60 * 60;
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; SameSite=Lax`;
};

const clearCookie = (name) => {
  document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
};

const readRegisterDraft = () => {
  const raw = readCookie(REGISTER_DRAFT_COOKIE);
  if (!raw) {
    return {};
  }

  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
};

const writeRegisterDraft = (form) => {
  const draft = { modules: new FormData(form).getAll("modules[]") };
  form.querySelectorAll("input[name], select[name]").forEach((field) => {
    if (field.name === "modules[]") return;
    if (!["password", "confirm_password", "otp"].includes(field.name)) {
      draft[field.name] = field.value;
    }
  });
  writeCookie(REGISTER_DRAFT_COOKIE, JSON.stringify(draft));
};

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const registrationPasswordError = (value) => {
  const sw = getSavedLanguage() === "sw";
  const missing = [];
  if ([...value].length < 8) missing.push(sw ? "angalau herufi 8" : "at least 8 characters");
  if (!/[A-Z]/.test(value)) missing.push(sw ? "herufi kubwa (A-Z)" : "an uppercase letter (A-Z)");
  if (!/[0-9]/.test(value)) missing.push(sw ? "namba" : "a number");
  if (!/[\p{P}\p{S}]/u.test(value)) missing.push(sw ? "alama maalum (! au @)" : "a symbol (such as ! or @)");
  if (missing.length) return (sw ? "Nenosiri linahitaji: " : "Your password needs: ") + missing.join(", ") + ".";
  if (new TextEncoder().encode(value).length > 72 || /[\0\r\n]/.test(value)) {
    return sw ? "Tumia hadi baiti 72 bila kuvunja mstari au kutumia herufi batili." : "Use up to 72 bytes without line breaks or null characters.";
  }
  return "";
};
const availabilityChecks = new WeakMap();

const setAvailabilitySpinner = (input, isChecking) => {
  input?.closest(".input-check")?.querySelector("[data-input-spinner]")?.toggleAttribute("hidden", !isChecking);
};

const checkRegistrationAvailability = async (input) => {
  if (!["phone", "email"].includes(input?.name) || !input.value.trim()) {
    setAvailabilitySpinner(input, false);
    return "";
  }

  const value = input.value.trim();
  const checkToken = (availabilityChecks.get(input)?.token || 0) + 1;
  availabilityChecks.set(input, { token: checkToken, value, error: "" });
  setAvailabilitySpinner(input, true);

  const params = new URLSearchParams();
  params.set(input.name, value);

  try {
    const response = await fetch(`${getBasePath()}api/check-registration.php?${params.toString()}`);
    const payload = await response.json();
    const current = availabilityChecks.get(input);

    if (!current || current.token !== checkToken || input.value.trim() !== value) {
      return "";
    }

    if (!response.ok || !payload.ok) {
      current.error = payload.message || "Unable to check account details.";
      return current.error;
    }

    if (input.name === "phone" && payload.phoneExists) {
      current.error = "This phone number is already registered.";
      return current.error;
    }

    if (input.name === "email" && payload.emailExists) {
      current.error = "This email is already registered.";
      return current.error;
    }

    current.error = "";
    return "";
  } catch {
    const current = availabilityChecks.get(input);

    if (current && current.token === checkToken && input.value.trim() === value) {
      current.error = "Unable to check account details.";
      return current.error;
    }

    return "";
  } finally {
    const current = availabilityChecks.get(input);

    if (current?.token === checkToken) {
      setAvailabilitySpinner(input, false);
    }
  }
};

const setupBottomSheet = () => {
  const menu = document.querySelector("[data-menu]");
  const openButton = document.querySelector("[data-menu-open]");
  const closeButton = document.querySelector("[data-menu-close]");

  if (!menu || !openButton || !closeButton) {
    return;
  }

  const openMenu = () => {
    menu.hidden = false;
    openButton.setAttribute("aria-expanded", "true");
    closeButton.focus();
  };

  const closeMenu = () => {
    menu.hidden = true;
    openButton.setAttribute("aria-expanded", "false");
    openButton.focus();
  };

  openButton.addEventListener("click", openMenu);
  closeButton.addEventListener("click", closeMenu);
  menu.addEventListener("click", (event) => {
    if (event.target === menu) {
      closeMenu();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      closeMenu();
    }
  });
};

const showAppModal = (title, message) => new Promise((resolve) => {
  const modal = document.querySelector("[data-app-modal]");
  const titleEl = modal?.querySelector("[data-app-modal-title]");
  const messageEl = modal?.querySelector("[data-app-modal-message]");
  const closeButton = modal?.querySelector("[data-app-modal-close]");

  if (!modal || !titleEl || !messageEl || !closeButton) {
    console.warn(`${title}: ${message}`);
    resolve();
    return;
  }

  const close = () => {
    modal.hidden = true;
    closeButton.removeEventListener("click", close);
    resolve();
  };

  titleEl.textContent = title;
  messageEl.textContent = message;
  closeButton.dataset.i18nAutoText = "OK";
  closeButton.textContent = "OK";
  closeButton.className = "btn btn-primary full";
  modal.querySelectorAll("[data-app-modal-extra]").forEach((node) => node.remove());
  modal.hidden = false;
  closeButton.addEventListener("click", close);
  closeButton.focus();
});

const showConfirmModal = ({ title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", danger = false }) => new Promise((resolve) => {
  const modal = document.querySelector("[data-app-modal]");
  const titleEl = modal?.querySelector("[data-app-modal-title]");
  const messageEl = modal?.querySelector("[data-app-modal-message]");
  const closeButton = modal?.querySelector("[data-app-modal-close]");
  const dialog = modal?.querySelector(".app-modal");

  if (!modal || !titleEl || !messageEl || !closeButton || !dialog) {
    resolve(false);
    return;
  }

  modal.querySelectorAll("[data-app-modal-extra]").forEach((node) => node.remove());

  const actions = document.createElement("div");
  actions.className = "modal-actions";
  actions.style.display = "grid";
  actions.style.gridTemplateColumns = "1fr 1fr";
  actions.style.gap = "10px";
  actions.style.marginTop = "8px";
  actions.style.width = "100%";
  actions.dataset.appModalExtra = "";

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.className = "btn btn-secondary full";
  cancelButton.textContent = cancelLabel;

  closeButton.dataset.i18nAutoText = confirmLabel;
  closeButton.textContent = confirmLabel;
  closeButton.className = danger ? "btn btn-danger full" : "btn btn-primary full";
  actions.append(cancelButton, closeButton);
  dialog.append(actions);

  let finished = false;
  const finish = (value) => {
    if (finished) return;
    finished = true;
    modal.hidden = true;
    closeButton.removeEventListener("click", confirm);
    cancelButton.removeEventListener("click", cancel);
    document.removeEventListener("keydown", onKeydown);
    actions.remove();
    dialog.append(closeButton);
    closeButton.dataset.i18nAutoText = "OK";
    closeButton.textContent = "OK";
    closeButton.className = "btn btn-primary full";
    resolve(value);
  };
  const confirm = (e) => {
    e?.preventDefault();
    finish(true);
  };
  const cancel = (e) => {
    e?.preventDefault();
    finish(false);
  };
  const onKeydown = (e) => {
    if (e.key === "Escape") {
      finish(false);
    }
  };

  titleEl.textContent = title;
  messageEl.textContent = message;
  modal.hidden = false;
  document.addEventListener("keydown", onKeydown);
  closeButton.addEventListener("click", confirm);
  cancelButton.addEventListener("click", cancel);
  cancelButton.focus();
});

const showPromptModal = ({
  title,
  message = "",
  placeholder = "",
  defaultValue = "",
  confirmLabel = "OK",
  cancelLabel = "Cancel",
  inputType = "text",
}) => new Promise((resolve) => {
  const modal = document.querySelector("[data-app-modal]");
  const titleEl = modal?.querySelector("[data-app-modal-title]");
  const messageEl = modal?.querySelector("[data-app-modal-message]");
  const closeButton = modal?.querySelector("[data-app-modal-close]");
  const dialog = modal?.querySelector(".app-modal");

  if (!modal || !titleEl || !messageEl || !closeButton || !dialog) {
    resolve(null);
    return;
  }

  modal.querySelectorAll("[data-app-modal-extra]").forEach((node) => node.remove());

  const input = document.createElement("input");
  input.type = inputType;
  input.className = "app-modal-input";
  input.placeholder = placeholder;
  input.value = defaultValue || "";
  input.dataset.appModalExtra = "";
  input.style.marginTop = "4px";

  const actions = document.createElement("div");
  actions.className = "modal-actions";
  actions.style.display = "grid";
  actions.style.gridTemplateColumns = "1fr 1fr";
  actions.style.gap = "10px";
  actions.style.marginTop = "12px";
  actions.style.width = "100%";
  actions.dataset.appModalExtra = "";

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.className = "btn btn-secondary full";
  cancelButton.textContent = cancelLabel;

  closeButton.dataset.i18nAutoText = confirmLabel;
  closeButton.textContent = confirmLabel;
  closeButton.className = "btn btn-primary full";

  messageEl.insertAdjacentElement("afterend", input);
  actions.append(cancelButton, closeButton);
  dialog.append(actions);

  let finished = false;
  const finish = (value) => {
    if (finished) return;
    finished = true;
    modal.hidden = true;
    closeButton.removeEventListener("click", confirm);
    cancelButton.removeEventListener("click", cancel);
    input.removeEventListener("keydown", onInputKeydown);
    document.removeEventListener("keydown", onKeydown);
    actions.remove();
    input.remove();
    dialog.append(closeButton);
    closeButton.dataset.i18nAutoText = "OK";
    closeButton.textContent = "OK";
    closeButton.className = "btn btn-primary full";
    resolve(value);
  };
  const confirm = (e) => {
    e?.preventDefault();
    finish(input.value.trim() || null);
  };
  const cancel = (e) => {
    e?.preventDefault();
    finish(null);
  };
  const onKeydown = (e) => {
    if (e.key === "Escape") {
      finish(null);
    }
  };
  const onInputKeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      confirm();
    }
  };

  titleEl.textContent = title;
  messageEl.textContent = message;
  modal.hidden = false;
  document.addEventListener("keydown", onKeydown);
  input.addEventListener("keydown", onInputKeydown);
  closeButton.addEventListener("click", confirm);
  cancelButton.addEventListener("click", cancel);
  input.focus();
  input.select();
});
const readStoredJson = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "");
  } catch {
    return fallback;
  }
};

const getStoredBusinessState = () => {
  const user = readStoredJson("zipoo.user", {});
  const businesses = readStoredJson("zipoo.businesses", []);
  const knownBusinesses = Array.isArray(businesses) && businesses.length
    ? businesses
    : user.business_id
      ? [{ id: user.business_id, business_name: user.business_name || `Business ${user.business_id}` }]
      : [];
  const savedBusinessId = localStorage.getItem("zipoo.currentBusinessId") || String(user.business_id || knownBusinesses[0]?.id || "");
  const selectedBusiness = knownBusinesses.find((business) => String(business.id) === savedBusinessId) || knownBusinesses[0] || null;

  return { user, knownBusinesses, selectedBusiness };
};

const refreshStoredBusinesses = async () => {
  try {
    const response = await fetch(`${getBasePath()}api/businesses.php`);
    const payload = await response.json();

    if (!response.ok || !payload.ok || !Array.isArray(payload.businesses)) {
      return null;
    }

    localStorage.setItem("zipoo.businesses", JSON.stringify(payload.businesses));
    if (payload.current_business_id) {
      localStorage.setItem("zipoo.currentBusinessId", String(payload.current_business_id));
      const selectedBusiness = payload.businesses.find((business) => String(business.id) === String(payload.current_business_id));
      if (selectedBusiness) {
        const savedUser = readStoredJson("zipoo.user", {});
        localStorage.setItem("zipoo.user", JSON.stringify({
          ...savedUser,
          business_id: selectedBusiness.id,
          business_name: selectedBusiness.business_name,
        }));
      }
    }
    return payload;
  } catch {
    // Keep the locally saved business list when offline or logged out.
  }
  return null;
};

const refreshStoredAccount = async () => {
  try {
    const response = await fetch(`${getBasePath()}api/account.php`);
    if (response.status === 401) {
      if (navigator.onLine && (document.querySelector("[data-settings-page]") || document.querySelector("[data-quick-panel]"))) {
        localStorage.removeItem("zipoo.isLoggedIn");
        window.location.replace(`${getBasePath()}login`);
      }
      return null;
    }
    const payload = await response.json();
    if (response.ok && payload.ok && payload.user) {
      const savedUser = readStoredJson("zipoo.user", {});
      localStorage.setItem("zipoo.user", JSON.stringify({ ...savedUser, ...payload.user }));
      if (payload.user.impersonation?.active) {
        localStorage.setItem("zipoo.impersonation", JSON.stringify(payload.user.impersonation));
        renderImpersonationBanner(payload.user.impersonation);
      } else {
        localStorage.removeItem("zipoo.impersonation");
        renderImpersonationBanner(null);
      }
      return payload.user;
    }
  } catch {
    // Keep existing local account details for offline rendering.
  }
  return null;
};

const renderImpersonationBanner = (impersonation) => {
  const existing = document.querySelector("[data-impersonation-banner]");
  if (!impersonation?.active) {
    existing?.remove();
    document.body.classList.remove("is-impersonating");
    return;
  }
  const banner = existing || document.createElement("div");
  banner.dataset.impersonationBanner = "true";
  banner.className = "impersonation-banner";
  banner.innerHTML = `
    <strong>Impersonating ${impersonation.user_name || "client"}</strong>
    <span>${impersonation.business_name || "Client business"} · ${impersonation.admin_name || "SaaS Admin"}</span>
    <button type="button" data-stop-impersonation>Exit</button>
  `;
  if (!existing) {
    document.body.prepend(banner);
  }
  document.body.classList.add("is-impersonating");
  banner.querySelector("[data-stop-impersonation]")?.addEventListener("click", async () => {
    const body = new FormData();
    body.set("action", "stop");
    const response = await fetch(`${getBasePath()}api/saas-impersonate.php`, { method: "POST", body });
    const payload = await response.json().catch(() => ({}));
    localStorage.removeItem("zipoo.isLoggedIn");
    localStorage.removeItem("zipoo.user");
    localStorage.removeItem("zipoo.businesses");
    localStorage.removeItem("zipoo.currentBusinessId");
    localStorage.removeItem("zipoo.impersonation");
    window.location.href = payload.redirect || `${getBasePath()}saas/users`;
  });
};

renderImpersonationBanner(readStoredJson("zipoo.impersonation", null));
const switchStoredBusiness = async (businessId) => {
  const body = new FormData();
  body.set("action", "switch");
  body.set("business_id", businessId);

  const response = await fetch(`${getBasePath()}api/businesses.php`, {
    method: "POST",
    body,
  });
  const payload = await response.json();

  if (!response.ok || !payload.ok) {
    throw new Error(payload.message || "Unable to switch business.");
  }

  localStorage.setItem("zipoo.currentBusinessId", String(businessId));
  if (payload.business) {
    const { knownBusinesses } = getStoredBusinessState();
    const nextBusinesses = knownBusinesses.map((business) => (
      String(business.id) === String(payload.business.id) ? payload.business : business
    ));
    localStorage.setItem("zipoo.businesses", JSON.stringify(nextBusinesses));
  }
  if (payload.role || Array.isArray(payload.permissions)) {
    const user = readStoredJson("zipoo.user", null) || {};
    localStorage.setItem("zipoo.user", JSON.stringify({
      ...user,
      business_id: Number(businessId),
      business_name: payload.business?.business_name || user.business_name,
      role: payload.role || user.role,
      permissions: Array.isArray(payload.permissions) ? payload.permissions : (user.permissions || []),
    }));
  }

  return payload.business;
};

const setupQuickPanel = () => {
  const panel = document.querySelector("[data-quick-panel]");
  const openButton = document.querySelector("[data-quick-open]");
  const closeButton = document.querySelector("[data-quick-close]");
  const logoutButton = document.querySelector("[data-logout]");
  const currentBusiness = document.querySelector("[data-current-business]");
  const companySwitcher = document.querySelector("[data-company-switcher]");
  const companyCurrent = document.querySelector(".company-current");
  const companySelectWrap = document.querySelector("[data-company-select-wrap]");
  const companyOptions = document.querySelector("[data-company-select-options]");

  const closeCompanyMenu = () => {
    if (companySelectWrap) companySelectWrap.hidden = true;
    companySwitcher?.classList.remove("is-open");
    companyCurrent?.setAttribute("aria-expanded", "false");
  };

  const syncQuickBusinessUi = () => {
    const { knownBusinesses, selectedBusiness } = getStoredBusinessState();
    if (currentBusiness) {
      currentBusiness.textContent = selectedBusiness?.business_name || "Business";
    }
    if (companySelectWrap && companyOptions) {
      companyOptions.replaceChildren(...knownBusinesses.map((business) => {
        const isSelected = String(business.id) === String(selectedBusiness?.id || "");
        const button = document.createElement("button");
        button.type = "button";
        button.className = `company-option${isSelected ? " active" : ""}`;
        button.dataset.businessId = String(business.id);
        button.textContent = business.business_name || `Business ${business.id}`;
        button.setAttribute("aria-pressed", isSelected ? "true" : "false");
        return button;
      }));
      companySelectWrap.hidden = true;
      companySwitcher?.classList.toggle("can-switch", knownBusinesses.length > 1);
      if (companyCurrent) {
        companyCurrent.tabIndex = knownBusinesses.length > 1 ? 0 : -1;
        companyCurrent.setAttribute("role", knownBusinesses.length > 1 ? "button" : "presentation");
        companyCurrent.setAttribute("aria-expanded", "false");
      }
    }
  };

  syncQuickBusinessUi();
  refreshStoredAccount().then(syncQuickBusinessUi);
  refreshStoredBusinesses().then(syncQuickBusinessUi);

  const openButtons = document.querySelectorAll("[data-quick-open]");

  if (!panel || !closeButton) {
    return;
  }

  const openPanel = () => {
    panel.hidden = false;
    openButtons.forEach((b) => b.setAttribute("aria-expanded", "true"));
    closeButton.focus();
  };

  const closePanel = () => {
    panel.hidden = true;
    openButtons.forEach((b) => b.setAttribute("aria-expanded", "false"));
    closeCompanyMenu();
  };

  const toggleCompanyMenu = () => {
    const { knownBusinesses } = getStoredBusinessState();
    if (knownBusinesses.length <= 1 || !companySelectWrap) return;
    const willOpen = companySelectWrap.hidden;
    companySelectWrap.hidden = !willOpen;
    companySwitcher?.classList.toggle("is-open", willOpen);
    companyCurrent?.setAttribute("aria-expanded", willOpen ? "true" : "false");
  };

  openButtons.forEach((btn) => btn.addEventListener("click", openPanel));
  closeButton.addEventListener("click", closePanel);
  panel.addEventListener("click", (event) => {
    if (event.target === panel) {
      closePanel();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (companySelectWrap && !companySelectWrap.hidden) {
        closeCompanyMenu();
        companyCurrent?.focus();
        return;
      }
      if (!panel.hidden) {
        closePanel();
      }
    }
  });

  companyCurrent?.addEventListener("click", toggleCompanyMenu);
  companyCurrent?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleCompanyMenu();
    }
  });

  companyOptions?.addEventListener("click", async (event) => {
    const option = event.target.closest("[data-business-id]");
    if (!option || !companyOptions.contains(option)) return;
    const previousValue = String(getStoredBusinessState().selectedBusiness?.id || "");
    const nextValue = option.dataset.businessId;
    if (!nextValue || nextValue === previousValue) {
      closeCompanyMenu();
      return;
    }

    companyOptions.querySelectorAll("button").forEach((button) => {
      button.disabled = true;
    });
    try {
      await switchStoredBusiness(nextValue);
      await refreshStoredBusinesses();
      syncQuickBusinessUi();
      closePanel();
    } catch (error) {
      await showAppModal("Unable to switch business", error.message || "Please try again.");
      syncQuickBusinessUi();
    }
  });

  document.addEventListener("click", (event) => {
    if (companySwitcher && !companySwitcher.contains(event.target)) {
      closeCompanyMenu();
    }
  });

  logoutButton?.addEventListener("click", async () => {
    if (readStoredJson("zipoo.impersonation", null)?.active) {
      const body = new FormData();
      body.set("action", "stop");
      await fetch(`${getBasePath()}api/saas-impersonate.php`, { method: "POST", body }).catch(() => null);
    } else {
      await fetch(`${getBasePath()}api/logout.php`, { method: "POST" }).catch(() => null);
    }
    localStorage.removeItem("zipoo.isLoggedIn");
    localStorage.removeItem("zipoo.user");
    localStorage.removeItem("zipoo.businesses");
    localStorage.removeItem("zipoo.currentBusinessId");
    localStorage.removeItem("zipoo.impersonation");
    window.location.href = `${getBasePath()}login`;
  });
};
const initSearchSelect = (select) => {
  if (!select || select.dataset.searchSelectInitialized === "true") return;
  select.dataset.searchSelectInitialized = "true";

  const trigger = select.querySelector("[data-search-select-trigger]");
  const panel = select.querySelector("[data-search-select-panel]");
  const search = select.querySelector("[data-search-select-search]");
  const valueInput = select.querySelector("[data-search-select-value]");
  const label = select.querySelector("[data-search-select-label]");
  if (!trigger || !panel || !search || !valueInput || !label) return;

  const getOptions = () => [...select.querySelectorAll("[data-search-select-option]")];

  const close = () => {
    panel.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    select.classList.remove("is-open");
  };

  const open = () => {
    document.querySelectorAll("[data-search-select-panel]:not([hidden])").forEach((otherPanel) => {
      if (otherPanel !== panel) {
        otherPanel.hidden = true;
        const otherSelect = otherPanel.closest("[data-search-select]");
        otherSelect?.classList.remove("is-open");
        otherSelect?.querySelector("[data-search-select-trigger]")?.setAttribute("aria-expanded", "false");
      }
    });
    panel.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    select.classList.add("is-open");
    search.value = "";
    getOptions().forEach((option) => {
      option.hidden = false;
    });
    search.focus();
  };

  const choose = (option) => {
    valueInput.value = option.dataset.value;
    valueInput.setAttribute("value", option.dataset.value);
    label.textContent = option.textContent.trim();
    label.removeAttribute("data-i18n");
    getOptions().forEach((item) => item.classList.toggle("active", item === option));
    valueInput.dispatchEvent(new Event("change", { bubbles: true }));
    close();
    trigger.focus();
  };

  trigger.addEventListener("click", (e) => {
    e.preventDefault();
    panel.hidden ? open() : close();
  });

  search.addEventListener("input", () => {
    const query = search.value.trim().toLowerCase();
    getOptions().forEach((option) => {
      const haystack = `${option.textContent} ${option.dataset.value} ${option.dataset.labelKey || ""}`.toLowerCase();
      option.hidden = Boolean(query) && !haystack.includes(query);
    });
  });

  search.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      trigger.focus();
    }
  });

  select.addEventListener("click", (event) => {
    const option = event.target.closest("[data-search-select-option]");
    if (option && select.contains(option)) {
      choose(option);
    }
  });

  valueInput.addEventListener("change", () => {
    const option = getOptions().find((item) => item.dataset.value === valueInput.value);
    if (option) {
      label.textContent = option.textContent.trim();
      label.removeAttribute("data-i18n");
      getOptions().forEach((item) => item.classList.toggle("active", item === option));
    }
  });

  document.addEventListener("click", (event) => {
    if (!select.contains(event.target)) {
      close();
    }
  });
};

const setupSearchSelects = (container = document) => {
  container.querySelectorAll("[data-search-select]").forEach(initSearchSelect);
};

const createSearchSelectElement = ({
  name,
  value = "",
  placeholder = "Select...",
  options = [],
  required = false,
  extraClass = "",
}) => {
  const wrapper = document.createElement("div");
  wrapper.className = `search-select ${extraClass}`.trim();
  wrapper.dataset.searchSelect = "";

  const hiddenInput = document.createElement("input");
  hiddenInput.type = "hidden";
  hiddenInput.name = name;
  hiddenInput.value = value || "";
  if (value) hiddenInput.setAttribute("value", value);
  if (required) hiddenInput.required = true;
  hiddenInput.dataset.searchSelectValue = "";

  const trigger = document.createElement("button");
  trigger.className = "search-select-trigger";
  trigger.type = "button";
  trigger.dataset.searchSelectTrigger = "";
  trigger.setAttribute("aria-expanded", "false");

  const labelSpan = document.createElement("span");
  labelSpan.dataset.searchSelectLabel = "";
  const selectedOpt = options.find((o) => String(o.value) === String(value));
  labelSpan.textContent = selectedOpt ? selectedOpt.label : placeholder;

  const chevronSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  chevronSvg.setAttribute("viewBox", "0 0 512 512");
  chevronSvg.setAttribute("aria-hidden", "true");
  const chevronPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
  chevronPath.setAttribute("d", "M112 184l144 144 144-144");
  chevronSvg.append(chevronPath);
  trigger.append(labelSpan, chevronSvg);

  const panel = document.createElement("div");
  panel.className = "search-select-panel";
  panel.hidden = true;
  panel.dataset.searchSelectPanel = "";

  const searchInput = document.createElement("input");
  searchInput.type = "search";
  searchInput.dataset.searchSelectSearch = "";
  searchInput.placeholder = "Search";

  const optionsContainer = document.createElement("div");
  optionsContainer.className = "search-select-options";
  optionsContainer.dataset.searchSelectOptions = "";

  options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.searchSelectOption = "";
    btn.dataset.value = opt.value;
    btn.textContent = opt.label;
    if (opt.labelKey) btn.dataset.labelKey = opt.labelKey;
    if (String(opt.value) === String(value)) {
      btn.classList.add("active");
    }
    optionsContainer.append(btn);
  });

  panel.append(searchInput, optionsContainer);
  wrapper.append(hiddenInput, trigger, panel);

  initSearchSelect(wrapper);
  return wrapper;
};

const setSearchSelectOptions = (select, options, placeholderKey, selectedValue = null) => {
  const optionsNode = select?.querySelector("[data-search-select-options]");
  const valueInput = select?.querySelector("[data-search-select-value]");
  const label = select?.querySelector("[data-search-select-label]");
  const trigger = select?.querySelector("[data-search-select-trigger]");
  if (!select || !optionsNode || !valueInput || !label || !trigger) {
    return;
  }

  optionsNode.replaceChildren(...options.map((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.searchSelectOption = "";
    button.dataset.value = option.value;
    button.textContent = option.label;
    if (option.labelKey) button.dataset.labelKey = option.labelKey;
    return button;
  }));

  trigger.disabled = options.length === 0;

  const targetValue = selectedValue !== null && selectedValue !== undefined ? selectedValue : valueInput.value;
  const selected = options.find((option) => String(option.value) === String(targetValue));
  if (selected) {
    valueInput.value = selected.value;
    valueInput.setAttribute("value", selected.value);
    label.textContent = selected.label;
    label.removeAttribute("data-i18n");
    optionsNode.querySelectorAll("[data-search-select-option]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.value === String(selected.value));
    });
  } else {
    valueInput.value = "";
    valueInput.removeAttribute("value");
    if (placeholderKey && (placeholderKey.startsWith("register.") || placeholderKey.startsWith("common."))) {
      label.dataset.i18n = placeholderKey;
      setLanguage(getSavedLanguage());
    } else {
      label.textContent = placeholderKey || "Select...";
      label.removeAttribute("data-i18n");
    }
  }
};

const setupSettingsPage = () => {
  const page = document.querySelector("[data-settings-page]");
  if (!page) {
    return;
  }

  page.querySelectorAll("details.settings-accordion").forEach((details) => {
    details.open = false;
  });

  const ownerAvatar = document.querySelector("[data-owner-avatar]");
  const ownerProfileName = document.querySelector("[data-owner-profile-name]");
  const ownerProfileMeta = document.querySelector("[data-owner-profile-meta]");
  const settingsName = document.querySelector("[data-settings-name]");
  const settingsPhone = document.querySelector("[data-settings-phone]");
  const settingsEmail = document.querySelector("[data-settings-email]");
  const settingsCurrentBusiness = document.querySelector("[data-settings-current-business]");
  const settingsBusinessList = document.querySelector("[data-settings-business-list]");
  const businessCount = document.querySelector("[data-business-count]");
  const profileModal = document.querySelector("[data-profile-modal]");
  const profileForm = document.querySelector("[data-profile-form]");
  const businessOpen = document.querySelector("[data-business-manager-open]");
  const businessModal = document.querySelector("[data-business-manager-modal]");
  const businessClose = document.querySelector("[data-business-manager-close]");
  const businessManagerList = document.querySelector("[data-business-manager-list]");
  const openCreateBusinessBtn = document.querySelector("[data-open-create-business]");
  const createBusinessModal = document.querySelector("[data-business-create-modal]");
  const closeCreateBusinessBtn = document.querySelector("[data-business-create-close]");
  const createFlowForm = document.querySelector("[data-business-create-flow]");
  const createRegionSelect = document.querySelector('[data-create-location="region"]');
  const createDistrictSelect = document.querySelector('[data-create-location="district"]');
  const createError = document.querySelector("[data-create-flow-error]");
  const generalModal = document.querySelector("[data-general-settings-modal]");
  const generalTitle = document.querySelector("[data-general-settings-title]");
  const generalCloseBtn = document.querySelector("[data-general-settings-close]");
  const generalForm = document.querySelector("[data-general-settings-form]");
  const generalIdInput = document.querySelector("[data-business-pref-id]");
  const generalError = document.querySelector("[data-general-settings-error]");
  const generalSubmit = document.querySelector("[data-general-settings-submit]");

  const openBusinessPreferencesModal = (business) => {
    if (!business) return;
    if (generalError) generalError.hidden = true;
    if (generalTitle) {
      generalTitle.textContent = `${business.business_name || "Business"} Preferences`;
    }
    if (generalIdInput) {
      generalIdInput.value = business.id || "";
    }
    if (generalForm) {
      if (generalForm.elements["currency"]) {
        generalForm.elements["currency"].value = business.currency || "TZS";
      }
      if (generalForm.elements["timezone"]) {
        generalForm.elements["timezone"].value = business.timezone || "Africa/Dar_es_Salaam";
      }
      if (generalForm.elements["tax_rate"]) {
        generalForm.elements["tax_rate"].value = business.tax_rate ?? "18.00";
      }
      if (generalForm.elements["vat_enabled"]) {
        generalForm.elements["vat_enabled"].checked = Number(business.vat_enabled) === 1;
      }
      if (generalForm.elements["tin"]) {
        generalForm.elements["tin"].value = business.tin || "";
      }
      if (generalForm.elements["vrn"]) {
        generalForm.elements["vrn"].value = business.vrn || "";
      }
      if (generalForm.elements["receipt_footer"]) {
        generalForm.elements["receipt_footer"].value = business.receipt_footer || "";
      }
      syncVatRateField();
    }
    if (generalModal) generalModal.hidden = false;
  };

  const vatEnabledToggle = document.querySelector("[data-vat-enabled-toggle]");
  const vatRateField = document.querySelector("[data-vat-rate-field]");
  function syncVatRateField() {
    if (vatRateField) vatRateField.hidden = !(vatEnabledToggle && vatEnabledToggle.checked);
  }
  vatEnabledToggle?.addEventListener("change", syncVatRateField);

  let editField = "";
  let editStep = "request";
  let regions = [];

  const ensureBusinessLocations = async () => {
    if (regions.length) {
      return regions;
    }
    try {
      const response = await fetch(`${getBasePath()}api/locations.php`);
      const payload = await response.json();
      regions = Array.isArray(payload.regions) ? payload.regions : [];
    } catch {
      regions = [];
    }
    return regions;
  };

  const labels = {
    full_name: "Name",
    phone: "Phone",
    email: "Email",
  };

  const storeAccount = (user) => {
    if (!user) return;
    const savedUser = readStoredJson("zipoo.user", {});
    localStorage.setItem("zipoo.user", JSON.stringify({ ...savedUser, ...user }));
  };

  const refreshAccount = async () => {
    const user = await refreshStoredAccount();
    if (user) {
      render();
    }
  };

  const businessDetailText = (business, isCurrent = false) => {
    const location = [business.region_name, business.district_name].filter(Boolean).join(" / ");
    const details = [business.business_type, location, business.plan_name, business.account_status].filter(Boolean);
    return isCurrent ? (details.length ? `Current - ${details.join(" - ")}` : "Current") : (details.join(" - ") || "Registered");
  };
  const renderBusinessRows = () => {
    const { knownBusinesses, selectedBusiness } = getStoredBusinessState();
    if (businessCount) businessCount.textContent = `${knownBusinesses.length} registered`;

    settingsBusinessList?.replaceChildren(...knownBusinesses.map((business) => {
      const isCurrent = String(business.id) === String(selectedBusiness?.id || "");
      const row = document.createElement("button");
      row.type = "button";
      row.className = `settings-list-row business-settings-row${isCurrent ? " current" : ""}`;
      const name = document.createElement("span");
      const value = document.createElement("strong");
      name.textContent = business.business_name || `Business ${business.id}`;
      value.textContent = businessDetailText(business, isCurrent);
      const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      chevron.setAttribute("viewBox", "0 0 512 512");
      chevron.setAttribute("aria-hidden", "true");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "M184 112l144 144-144 144");
      chevron.append(path);
      row.append(name, value, chevron);

      row.addEventListener("click", async () => {
        if (businessModal) businessModal.hidden = false;
        await ensureBusinessLocations();
        renderBusinessManager(business.id);
        await loadBusinessLocations();
      });

      return row;
    }));
  };

  const renderBusinessManager = (openBusinessId = null) => {
    const { knownBusinesses, selectedBusiness } = getStoredBusinessState();
    businessManagerList?.replaceChildren(...knownBusinesses.map((business) => {
      const isCurrent = String(business.id) === String(selectedBusiness?.id || "");
      const isOpen = openBusinessId !== null && String(business.id) === String(openBusinessId);

      const item = document.createElement("div");
      item.className = `business-accordion-item${isOpen ? " is-open" : ""}${isCurrent ? " current" : ""}`;
      item.dataset.businessItemId = String(business.id);

      // Accordion header: shows only business name on the left and chevron on the right
      const header = document.createElement("button");
      header.type = "button";
      header.className = "business-accordion-header";
      header.setAttribute("aria-expanded", isOpen ? "true" : "false");

      const headerLeft = document.createElement("div");
      headerLeft.className = "business-accordion-header-left";

      const name = document.createElement("span");
      name.className = "business-accordion-name";
      name.textContent = business.business_name || `Business ${business.id}`;
      headerLeft.append(name);

      if (isCurrent) {
        const servingPill = document.createElement("span");
        servingPill.className = "business-serving-pill";
        servingPill.textContent = "Serving";
        headerLeft.append(servingPill);
      }

      const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      chevron.setAttribute("class", "business-accordion-chevron");
      chevron.setAttribute("viewBox", "0 0 512 512");
      chevron.setAttribute("aria-hidden", "true");
      const chevronPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
      chevronPath.setAttribute("d", "M184 112l144 144-144 144");
      chevron.append(chevronPath);

      header.append(headerLeft, chevron);

      // Accordion panel: contains editable business details
      const panel = document.createElement("div");
      panel.className = "business-accordion-panel";
      panel.hidden = !isOpen;

      const form = document.createElement("form");
      form.className = "business-accordion-form";

      // Hidden business id
      const idInput = document.createElement("input");
      idInput.type = "hidden";
      idInput.name = "business_id";
      idInput.value = String(business.id);

      // Business name field
      const nameRow = document.createElement("label");
      nameRow.className = "business-accordion-field";
      const nameLabel = document.createElement("span");
      nameLabel.className = "business-field-label";
      nameLabel.textContent = "Business name";
      const nameInput = document.createElement("input");
      nameInput.type = "text";
      nameInput.name = "business_name";
      nameInput.className = "business-field-input";
      nameInput.value = business.business_name || "";
      nameInput.required = true;
      nameRow.append(nameLabel, nameInput);

      // Business type field (css formatted select with search)
      const typeRow = document.createElement("div");
      typeRow.className = "business-accordion-field";
      const typeLabel = document.createElement("span");
      typeLabel.className = "business-field-label";
      typeLabel.textContent = "Business type";
      const typeSelect = createSearchSelectElement({
        name: "business_type",
        value: business.business_type || "service",
        options: [
          { value: "retail", label: "Retail" },
          { value: "service", label: "Service" },
          { value: "wholesale", label: "Wholesale" },
        ],
        required: true,
      });
      typeRow.append(typeLabel, typeSelect);

      // Region field (css formatted select with search)
      const regionRow = document.createElement("div");
      regionRow.className = "business-accordion-field";
      const regionLabel = document.createElement("span");
      regionLabel.className = "business-field-label";
      regionLabel.textContent = "Region";
      const regionSelect = createSearchSelectElement({
        name: "region",
        value: business.region_code || "",
        placeholder: "Select region",
        options: regions.map((r) => ({ value: r.value, label: r.label })),
        required: true,
      });
      regionRow.append(regionLabel, regionSelect);

      // District field (css formatted select with search)
      const districtRow = document.createElement("div");
      districtRow.className = "business-accordion-field";
      const districtLabel = document.createElement("span");
      districtLabel.className = "business-field-label";
      districtLabel.textContent = "District";
      const currentReg = regions.find((r) => r.value === (business.region_code || ""));
      const districtOptions = currentReg?.districts || [];
      const districtSelect = createSearchSelectElement({
        name: "district",
        value: business.district_code || "",
        placeholder: "Select district",
        options: districtOptions.map((d) => ({ value: d.value, label: d.label })),
        required: true,
      });
      districtRow.append(districtLabel, districtSelect);

      const regionValInput = regionSelect.querySelector("[data-search-select-value]");
      regionValInput?.addEventListener("change", () => {
        const found = regions.find((r) => r.value === regionValInput.value);
        setSearchSelectOptions(districtSelect, found?.districts || [], "Select district");
      });

      if (!regions.length) {
        ensureBusinessLocations().then((loadedRegions) => {
          setSearchSelectOptions(
            regionSelect,
            loadedRegions.map((r) => ({ value: r.value, label: r.label })),
            "Select region",
            business.region_code
          );
          const currentLoadedReg = loadedRegions.find((r) => r.value === (business.region_code || regionValInput?.value));
          setSearchSelectOptions(
            districtSelect,
            currentLoadedReg?.districts || [],
            "Select district",
            business.district_code
          );
        });
      }

      // Meta info rows: Plan & Status
      const planRow = document.createElement("div");
      planRow.className = "settings-list-row field-row read-only-row";
      const planLabel = document.createElement("span");
      planLabel.textContent = "Subscription plan";
      const planValue = document.createElement("strong");
      planValue.textContent = business.plan_name || "Starter";
      planRow.append(planLabel, planValue);

      const statusRow = document.createElement("div");
      statusRow.className = "settings-list-row field-row read-only-row";
      const statusLabel = document.createElement("span");
      statusLabel.textContent = "Account status";
      const statusValue = document.createElement("strong");
      const status = (business.account_status || "active").toLowerCase();
      statusValue.className = `status-tag ${status}`;
      statusValue.textContent = status.toUpperCase();
      statusRow.append(statusLabel, statusValue);

      // Business General Preferences button row
      const prefRow = document.createElement("button");
      prefRow.type = "button";
      prefRow.className = "settings-list-row";
      prefRow.style.borderRadius = "var(--radius)";
      prefRow.style.border = "1px solid var(--color-line)";
      prefRow.style.background = "#fff";
      prefRow.style.marginBottom = "8px";

      const prefLabel = document.createElement("span");
      prefLabel.textContent = "General preferences";

      const prefValue = document.createElement("strong");
      const bCur = business.currency || "TZS";
      const bTz = (business.timezone || "Africa/Dar_es_Salaam").split("/").pop();
      prefValue.textContent = `${bCur} • ${bTz}`;

      const prefSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      prefSvg.setAttribute("viewBox", "0 0 512 512");
      prefSvg.setAttribute("aria-hidden", "true");
      const prefPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
      prefPath.setAttribute("d", "M184 112l144 144-144 144");
      prefSvg.append(prefPath);

      prefRow.append(prefLabel, prefValue, prefSvg);
      prefRow.addEventListener("click", () => {
        openBusinessPreferencesModal(business);
      });

      // Inline error message
      const errorMsg = document.createElement("p");
      errorMsg.className = "inline-error";
      errorMsg.hidden = true;

      // Actions section
      const actions = document.createElement("div");
      actions.className = "business-accordion-actions";

      const saveBtn = document.createElement("button");
      saveBtn.className = "btn btn-primary full";
      saveBtn.type = "submit";
      saveBtn.textContent = "Save changes";
      actions.append(saveBtn);

      if (!isCurrent) {
        const secondaryActions = document.createElement("div");
        secondaryActions.className = "business-accordion-secondary-actions";

        const setDefault = document.createElement("button");
        setDefault.type = "button";
        setDefault.className = "btn btn-outline btn-sm";
        setDefault.textContent = "Set serving";
        setDefault.addEventListener("click", async () => {
          setDefault.disabled = true;
          try {
            await switchStoredBusiness(String(business.id));
            render();
            renderBusinessManager(business.id);
            await showAppModal("Business changed", `${business.business_name || "Business"} is now serving.`);
          } catch (error) {
            await showAppModal("Unable to switch business", error.message || "Please try again.");
          } finally {
            setDefault.disabled = false;
          }
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "btn btn-danger-outline btn-sm";
        deleteButton.textContent = "Delete business";
        deleteButton.addEventListener("click", async () => {
          const confirmed = window.confirm(`Are you sure you want to delete ${business.business_name || "this business"}?`);
          if (!confirmed) return;

          const body = new FormData();
          body.set("action", "delete");
          body.set("business_id", business.id);
          deleteButton.disabled = true;
          try {
            const response = await fetch(`${getBasePath()}api/businesses.php`, { method: "POST", body });
            const payload = await response.json();
            if (!response.ok || !payload.ok) {
              throw new Error(payload.message || "Unable to delete business.");
            }
            if (Array.isArray(payload.businesses)) {
              localStorage.setItem("zipoo.businesses", JSON.stringify(payload.businesses));
            }
            render();
            renderBusinessManager();
            await showAppModal("Business deleted", `${business.business_name || "Business"} was deleted.`);
          } catch (error) {
            await showAppModal("Unable to delete business", error.message || "Please try again.");
          } finally {
            deleteButton.disabled = false;
          }
        });

        secondaryActions.append(setDefault, deleteButton);
        actions.append(secondaryActions);
      } else {
        const servingNotice = document.createElement("div");
        servingNotice.className = "business-serving-notice";
        servingNotice.textContent = "Currently serving business";
        actions.append(servingNotice);
      }

      form.append(idInput, nameRow, typeRow, regionRow, districtRow, planRow, statusRow, prefRow, errorMsg, actions);
      panel.append(form);

      // Accordion toggle behavior
      header.addEventListener("click", () => {
        const currentlyOpen = !panel.hidden;

        // Close other accordion items
        businessManagerList?.querySelectorAll(".business-accordion-item").forEach((otherItem) => {
          if (otherItem !== item) {
            otherItem.classList.remove("is-open");
            const otherHeader = otherItem.querySelector(".business-accordion-header");
            const otherPanel = otherItem.querySelector(".business-accordion-panel");
            if (otherHeader) otherHeader.setAttribute("aria-expanded", "false");
            if (otherPanel) otherPanel.hidden = true;
          }
        });

        if (currentlyOpen) {
          item.classList.remove("is-open");
          header.setAttribute("aria-expanded", "false");
          panel.hidden = true;
        } else {
          item.classList.add("is-open");
          header.setAttribute("aria-expanded", "true");
          panel.hidden = false;
        }
      });

      // Save form submit
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        errorMsg.hidden = true;
        saveBtn.disabled = true;
        saveBtn.textContent = "Saving...";

        const body = new FormData(form);
        body.set("action", "update");

        try {
          const response = await fetch(`${getBasePath()}api/businesses.php`, {
            method: "POST",
            body,
          });
          const payload = await response.json();
          if (!response.ok || !payload.ok) {
            throw new Error(payload.message || "Unable to update business.");
          }

          if (Array.isArray(payload.businesses)) {
            localStorage.setItem("zipoo.businesses", JSON.stringify(payload.businesses));
          }

          const { selectedBusiness: currentSelected } = getStoredBusinessState();
          const isThisCurrent = String(business.id) === String(currentSelected?.id || "");
          if (isThisCurrent && payload.business) {
            const savedUser = readStoredJson("zipoo.user", {});
            localStorage.setItem("zipoo.user", JSON.stringify({
              ...savedUser,
              business_name: payload.business.business_name,
              business_type: payload.business.business_type,
              region_code: payload.business.region_code,
              district_code: payload.business.district_code,
            }));
          }

          render();
          renderBusinessManager(business.id);
          await showAppModal("Business updated", `${payload.business?.business_name || "Business"} details were updated.`);
        } catch (err) {
          errorMsg.textContent = err.message || "Unable to update business.";
          errorMsg.hidden = false;
        } finally {
          saveBtn.disabled = false;
          saveBtn.textContent = "Save changes";
        }
      });

      item.append(header, panel);
      return item;
    }));
  };

  const render = () => {
    const { user, selectedBusiness } = getStoredBusinessState();
    const ownerName = user.full_name || "Owner profile";
    const businessName = selectedBusiness?.business_name || user.business_name || "Business";
    if (ownerAvatar) ownerAvatar.textContent = (user.full_name ? user.full_name.trim().charAt(0).toUpperCase() : "U");
    if (ownerProfileName) ownerProfileName.textContent = ownerName;
    if (ownerProfileMeta) ownerProfileMeta.textContent = [user.phone, user.email].filter(Boolean).join(" - ") || "-";
    if (settingsName) settingsName.textContent = user.full_name || "-";
    if (settingsPhone) settingsPhone.textContent = user.phone || "-";
    if (settingsEmail) settingsEmail.textContent = user.email || "-";
    if (settingsCurrentBusiness) settingsCurrentBusiness.textContent = businessName;
    renderBusinessRows();
  };

  // Profile: every detail on one screen. A new phone or email is confirmed with codes, one at a time.
  const profileFields = ["full_name", "phone", "email"];
  const profileLabels = { phone: "phone number", email: "email address" };
  let profilePending = [];
  let profileVerifying = "";

  const showProfileStep = (field, sentMessage = "") => {
    profileVerifying = field;
    const otp = profileForm.querySelector("[data-profile-otp]");
    otp.hidden = !field;
    profileFields.forEach((name) => { profileForm.elements[name].readOnly = Boolean(field); });
    ["old_otp", "new_otp"].forEach((name) => {
      profileForm.elements[name].value = "";
      profileForm.elements[name].required = Boolean(field);
    });
    profileForm.querySelector("[data-profile-otp-note]").textContent = field ? `${sentMessage} Enter both codes to confirm your new ${profileLabels[field]}.` : "";
    profileForm.querySelector("[data-profile-submit]").textContent = field ? "Verify and save" : "Save changes";
  };

  const postAccount = async (data) => {
    const body = new FormData();
    Object.entries(data).forEach(([key, value]) => body.set(key, value));
    const response = await fetch(`${getBasePath()}api/account.php`, { method: "POST", body });
    const payload = await response.json();
    if (!response.ok || !payload.ok) throw new Error(payload.message || "Unable to update account.");
    if (payload.user) {
      storeAccount(payload.user);
      render();
    }
    return payload;
  };

  const saveNextProfileField = async () => {
    const field = profilePending.shift();
    if (!field) {
      profileModal.hidden = true;
      await showAppModal("Profile updated", "Your profile was updated.");
      return;
    }
    const payload = await postAccount({ action: "request_change", field, value: profileForm.elements[field].value.trim() });
    if (payload.user) {
      await saveNextProfileField();
      return;
    }
    showProfileStep(field, payload.message);
  };

  document.querySelector("[data-profile-open]")?.addEventListener("click", () => {
    if (!profileForm) return;
    const { user } = getStoredBusinessState();
    profileForm.reset();
    profileFields.forEach((name) => { profileForm.elements[name].value = user[name] || ""; });
    profileForm.querySelector("[data-profile-error]").hidden = true;
    profilePending = [];
    showProfileStep("");
    profileModal.hidden = false;
  });

  document.querySelector("[data-profile-close]")?.addEventListener("click", () => { profileModal.hidden = true; });

  profileForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const error = profileForm.querySelector("[data-profile-error]");
    const submit = profileForm.querySelector("[data-profile-submit]");
    error.hidden = true;
    submit.disabled = true;
    try {
      if (profileVerifying) {
        await postAccount({ action: "verify_change", old_otp: profileForm.elements.old_otp.value.trim(), new_otp: profileForm.elements.new_otp.value.trim() });
        showProfileStep("");
      } else {
        const { user } = getStoredBusinessState();
        profilePending = profileFields.filter((name) => profileForm.elements[name].value.trim() !== String(user[name] || "").trim());
        if (!profilePending.length) {
          profileModal.hidden = true;
          return;
        }
      }
      await saveNextProfileField();
    } catch (failure) {
      error.textContent = failure.message || "Unable to update account.";
      error.hidden = false;
    } finally {
      submit.disabled = false;
    }
  });

  // Create Business One-by-One Flow Setup
  const setupCreateBusinessFlow = () => {
    if (!createFlowForm) return null;

    const fields = [...createFlowForm.querySelectorAll("[data-create-flow-field]")];
    const dots = [...createFlowForm.querySelectorAll(".flow-dot")];
    const counter = createFlowForm.querySelector("[data-create-flow-count]");
    const eyebrow = createFlowForm.querySelector("[data-create-flow-eyebrow]");
    const title = createFlowForm.querySelector("[data-create-flow-title]");
    const helper = createFlowForm.querySelector("[data-create-flow-helper]");
    const backBtn = createFlowForm.querySelector("[data-create-flow-back]");
    const nextBtn = createFlowForm.querySelector("[data-create-flow-next]");
    const nextLabel = createFlowForm.querySelector("[data-create-flow-next-label]");
    const actions = createFlowForm.querySelector(".flow-actions");

    const stepsMeta = [
      {
        eyebrow: "Business Information",
        title: "Name your business",
        helper: "Enter the official trading name of your business.",
      },
      {
        eyebrow: "Business Information",
        title: "Select business type",
        helper: "Choose whether your business is retail, service, or wholesale.",
      },
      {
        eyebrow: "Business Location",
        title: "Choose your region",
        helper: "Select the region in Tanzania where your business operates.",
      },
      {
        eyebrow: "Business Location",
        title: "Choose your district",
        helper: "Select the specific district for this business.",
      },
    ];

    let currentStep = 0;

    const showStep = (step) => {
      currentStep = step;
      fields.forEach((field, i) => {
        const isActive = i === step;
        field.hidden = !isActive;
        field.classList.toggle("active", isActive);
      });

      dots.forEach((dot, i) => {
        dot.classList.toggle("active", i <= step);
      });

      if (counter) {
        counter.textContent = `${step + 1} / ${fields.length}`;
      }

      const meta = stepsMeta[step] || stepsMeta[0];
      if (eyebrow) eyebrow.textContent = meta.eyebrow;
      if (title) title.textContent = meta.title;
      if (helper) helper.textContent = meta.helper;

      if (backBtn) {
        backBtn.hidden = step === 0;
      }
      actions?.classList.toggle("first-step", step === 0);

      if (nextLabel) {
        nextLabel.textContent = step === fields.length - 1 ? "Create business" : "Next";
      }

      if (createError) {
        createError.hidden = true;
      }

      const targetInput = fields[step]?.querySelector("input:not([type=hidden]), [data-search-select-trigger]");
      setTimeout(() => targetInput?.focus(), 50);
    };

    const validateActiveField = () => {
      const activeField = fields[currentStep];
      if (!activeField) return true;

      const input = activeField.querySelector("[data-search-select-value], input:not([type=hidden])");
      const val = input ? input.value.trim() : "";

      if (currentStep === 0) {
        if (!val) {
          if (createError) {
            createError.textContent = "Please enter your business name.";
            createError.hidden = false;
          }
          activeField.querySelector("input")?.focus();
          return false;
        }
      } else if (currentStep === 1) {
        if (!val) {
          if (createError) {
            createError.textContent = "Please select a business type.";
            createError.hidden = false;
          }
          activeField.querySelector("[data-search-select-trigger]")?.focus();
          return false;
        }
      } else if (currentStep === 2) {
        if (!val) {
          if (createError) {
            createError.textContent = "Please select a region.";
            createError.hidden = false;
          }
          activeField.querySelector("[data-search-select-trigger]")?.focus();
          return false;
        }
      } else if (currentStep === 3) {
        if (!val) {
          if (createError) {
            createError.textContent = "Please select a district.";
            createError.hidden = false;
          }
          activeField.querySelector("[data-search-select-trigger]")?.focus();
          return false;
        }
      }

      if (createError) createError.hidden = true;
      return true;
    };

    backBtn?.addEventListener("click", () => {
      if (currentStep > 0) {
        showStep(currentStep - 1);
      }
    });

    const submitCreateForm = async () => {
      if (nextBtn) nextBtn.disabled = true;
      if (nextLabel) nextLabel.textContent = "Creating...";

      const body = new FormData(createFlowForm);
      body.set("action", "create");

      try {
        const response = await fetch(`${getBasePath()}api/businesses.php`, { method: "POST", body });
        const payload = await response.json();
        if (!response.ok || !payload.ok) {
          throw new Error(payload.message || "Unable to create business.");
        }

        const { knownBusinesses } = getStoredBusinessState();
        const nextBusinesses = Array.isArray(payload.businesses)
          ? payload.businesses
          : [...knownBusinesses, payload.business].filter(Boolean);
        localStorage.setItem("zipoo.businesses", JSON.stringify(nextBusinesses));
        if (payload.business?.id) {
          localStorage.setItem("zipoo.currentBusinessId", String(payload.business.id));
          // The creator is the admin of the new business, whatever their role was before.
          localStorage.setItem("zipoo.user", JSON.stringify({
            ...readStoredJson("zipoo.user", {}),
            business_id: payload.business.id,
            business_name: payload.business.business_name,
            role: payload.role,
            permissions: payload.permissions || [],
          }));
        }

        createFlowForm.reset();
        if (createBusinessModal) createBusinessModal.hidden = true;
        render();
        renderBusinessManager(payload.business?.id);
        await showAppModal("Business created", `${payload.business?.business_name || "New business"} is now serving.`);
      } catch (err) {
        if (createError) {
          createError.textContent = err.message || "Unable to create business.";
          createError.hidden = false;
        }
      } finally {
        if (nextBtn) nextBtn.disabled = false;
        if (nextLabel) nextLabel.textContent = currentStep === fields.length - 1 ? "Create business" : "Next";
      }
    };

    const advanceOrSubmit = async () => {
      if (!validateActiveField()) return;

      if (currentStep < fields.length - 1) {
        showStep(currentStep + 1);
      } else {
        await submitCreateForm();
      }
    };

    nextBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      advanceOrSubmit();
    });

    createFlowForm.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.target.matches("textarea") && !e.target.matches("[data-search-select-search]")) {
        e.preventDefault();
        advanceOrSubmit();
      }
    });

    // Handle Region & District search-selects in Create Flow
    const regionValInput = createRegionSelect?.querySelector("[data-search-select-value]");
    const districtValInput = createDistrictSelect?.querySelector("[data-search-select-value]");

    const updateCreateDistricts = () => {
      if (!createDistrictSelect || !regionValInput) return;
      const foundReg = regions.find((r) => r.value === regionValInput.value);
      const districts = foundReg?.districts || [];
      setSearchSelectOptions(createDistrictSelect, districts, "Select District");
    };

    regionValInput?.addEventListener("change", () => {
      if (districtValInput) {
        districtValInput.value = "";
        districtValInput.removeAttribute("value");
      }
      updateCreateDistricts();
    });

    return {
      reset: async () => {
        createFlowForm.reset();
        await ensureBusinessLocations();
        if (createRegionSelect) {
          setSearchSelectOptions(
            createRegionSelect,
            regions.map((r) => ({ value: r.value, label: r.label })),
            "Select Region"
          );
        }
        if (createDistrictSelect) {
          setSearchSelectOptions(createDistrictSelect, [], "Select District");
        }
        showStep(0);
      },
    };
  };

  const createFlowController = setupCreateBusinessFlow();

  openCreateBusinessBtn?.addEventListener("click", async () => {
    await createFlowController?.reset();
    if (createBusinessModal) createBusinessModal.hidden = false;
  });

  closeCreateBusinessBtn?.addEventListener("click", () => {
    if (createBusinessModal) createBusinessModal.hidden = true;
  });

  businessOpen?.addEventListener("click", async () => {
    if (businessModal) businessModal.hidden = false;
    await ensureBusinessLocations();
    renderBusinessManager();
  });

  businessClose?.addEventListener("click", () => {
    if (businessModal) businessModal.hidden = true;
  });

  generalCloseBtn?.addEventListener("click", () => {
    if (generalModal) generalModal.hidden = true;
  });

  generalForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (generalError) generalError.hidden = true;
    if (generalSubmit) generalSubmit.disabled = true;

    try {
      const formData = new FormData(generalForm);
      formData.set("action", "save_preferences");

      const res = await fetch(`${getBasePath()}api/businesses.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to save preferences.");
      }

      if (Array.isArray(data.businesses)) {
        localStorage.setItem("zipoo.businesses", JSON.stringify(data.businesses));
      }

      const updatedId = data.business?.id || generalIdInput?.value;
      const { selectedBusiness } = getStoredBusinessState();
      if (selectedBusiness && String(selectedBusiness.id) === String(updatedId)) {
        localStorage.setItem("zipoo.selected_business", JSON.stringify(data.business));
      }

      render();
      renderBusinessManager(updatedId);
      if (generalModal) generalModal.hidden = true;
      await showAppModal("Preferences Saved", `Preferences for ${data.business?.business_name || "business"} have been updated.`);
    } catch (err) {
      if (generalError) {
        generalError.textContent = err.message || "Failed to save preferences.";
        generalError.hidden = false;
      }
    } finally {
      if (generalSubmit) generalSubmit.disabled = false;
    }
  });

  render();
  refreshAccount().then(render);
  refreshStoredBusinesses().then(() => {
    render();
    renderBusinessManager();
  });
  setupSystemSettings();
};

const setupSystemSettings = () => {
  const page = document.querySelector("[data-settings-page]");
  if (!page) return;

  // Indicators
  const smtpStatusLabel = document.querySelector("[data-settings-smtp-status]");
  const smsSenderIdLabel = document.querySelector("[data-settings-sms-sender-id]");
  const senderIdCountLabel = document.querySelector("[data-settings-sender-id-count]");
  const languageLabel = document.querySelector("[data-settings-language-label]");

  // Triggers
  const openSmtpBtn = document.querySelector("[data-open-smtp-settings]");
  const openSmsBtn = document.querySelector("[data-open-sms-settings]");
  const openSenderIdBtn = document.querySelector("[data-open-sender-id-modal]");
  const openSenderIdFromSmsBtn = document.querySelector("[data-open-sender-id-modal-from-sms]");
  const openLanguageBtn = document.querySelector("[data-open-language-modal]");

  // Modals & Forms
  const smtpModal = document.querySelector("[data-smtp-modal]");
  const smtpCloseBtn = document.querySelector("[data-smtp-close]");
  const smtpForm = document.querySelector("[data-smtp-form]");
  const smtpError = document.querySelector("[data-smtp-error]");
  const smtpSubmit = document.querySelector("[data-smtp-submit]");
  const smtpTestForm = document.querySelector("[data-smtp-test-form]");
  const smtpTestError = document.querySelector("[data-smtp-test-error]");
  const smtpTestSubmit = document.querySelector("[data-smtp-test-submit]");

  const smsModal = document.querySelector("[data-sms-modal]");
  const smsCloseBtn = document.querySelector("[data-sms-close]");
  const smsForm = document.querySelector("[data-sms-form]");
  const smsError = document.querySelector("[data-sms-error]");
  const smsSubmit = document.querySelector("[data-sms-submit]");
  const smsTestForm = document.querySelector("[data-sms-test-form]");
  const smsTestError = document.querySelector("[data-sms-test-error]");
  const smsTestSubmit = document.querySelector("[data-sms-test-submit]");

  const senderIdModal = document.querySelector("[data-sender-id-modal]");
  const senderIdCloseBtn = document.querySelector("[data-sender-id-close]");
  const senderIdForm = document.querySelector("[data-sender-id-form]");
  const senderIdError = document.querySelector("[data-sender-id-error]");
  const senderIdSubmit = document.querySelector("[data-sender-id-submit]");
  const senderIdRequestsList = document.querySelector("[data-sender-id-requests-list]");

  const languageModal = document.querySelector("[data-language-modal]");
  const languageCloseBtn = document.querySelector("[data-language-close]");
  const langChoiceButtons = document.querySelectorAll("[data-lang-choice]");

  let cachedSettings = { smtp: {}, sms: {}, general: {}, sender_id_requests: [] };

  const updateLanguageLabel = () => {
    const lang = getSavedLanguage();
    if (languageLabel) {
      languageLabel.textContent = lang === "sw" ? "Kiswahili" : "English";
    }
    langChoiceButtons.forEach((btn) => {
      const isActive = btn.dataset.langChoice === lang;
      btn.classList.toggle("active", isActive);
      const icon = btn.querySelector(".lang-check-icon");
      if (icon) icon.style.opacity = isActive ? "1" : "0";
    });
  };

  const renderSenderIdRequests = (requests = []) => {
    if (!senderIdRequestsList) return;
    if (!requests || !requests.length) {
      senderIdRequestsList.innerHTML = `
        <div style="padding: 16px; text-align: center; color: var(--color-muted); font-size: 0.88rem;">
          No Sender ID requests submitted yet.
        </div>`;
      return;
    }

    senderIdRequestsList.innerHTML = requests.map((req) => {
      const statusClass = req.status === "approved" ? "approved" : (req.status === "rejected" ? "rejected" : "pending");
      const statusText = req.status === "approved" ? "Approved" : (req.status === "rejected" ? "Rejected" : "Pending Approval");
      const dateText = ZipooDates.day(req.created_at);
      return `
        <div class="settings-list-row field-display-row" style="display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding: 12px 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
            <strong style="color: var(--color-navy); font-size: 1rem; letter-spacing: 0.04em;">${req.sender_id}</strong>
            <span class="badge-status ${statusClass}">${statusText}</span>
          </div>
          <div style="font-size: 0.82rem; color: var(--color-text);">${req.company_name} &bull; ${req.purpose}</div>
          ${dateText ? `<div style="font-size: 0.75rem; color: var(--color-muted);">Submitted: ${dateText}</div>` : ""}
          ${req.admin_notes ? `<div style="font-size: 0.78rem; color: var(--color-danger); background: rgba(239, 68, 68, 0.08); padding: 4px 8px; border-radius: 4px;">Note: ${req.admin_notes}</div>` : ""}
        </div>
      `;
    }).join("");
  };

  const loadSettings = async () => {
    try {
      const res = await fetch(`${getBasePath()}api/settings.php`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !data.ok) return;

      cachedSettings = data;

      // Update SMTP label
      if (smtpStatusLabel) {
        smtpStatusLabel.textContent = data.smtp?.smtp_host ? "Configured" : "Configure";
      }

      // Update SMS label
      if (smsSenderIdLabel) {
        smsSenderIdLabel.textContent = data.sms?.sender_id || "MEGASMS";
      }

      // Update Sender ID count
      if (senderIdCountLabel) {
        const pendingCount = (data.sender_id_requests || []).filter(r => r.status === "pending").length;
        if (pendingCount > 0) {
          senderIdCountLabel.textContent = `${pendingCount} pending`;
        } else if ((data.sender_id_requests || []).length > 0) {
          senderIdCountLabel.textContent = `${data.sender_id_requests.length} requests`;
        } else {
          senderIdCountLabel.textContent = "Request";
        }
      }

      renderSenderIdRequests(data.sender_id_requests || []);
    } catch {
      // Quiet fail if network/api is offline
    }
  };

  // Open modals & populate
  openSmtpBtn?.addEventListener("click", () => {
    if (smtpError) smtpError.hidden = true;
    if (smtpForm) {
      smtpForm.elements["smtp_host"].value = cachedSettings.smtp?.smtp_host || "";
      smtpForm.elements["smtp_port"].value = cachedSettings.smtp?.smtp_port || "587";
      smtpForm.elements["smtp_username"].value = cachedSettings.smtp?.smtp_username || "";
      smtpForm.elements["smtp_password"].value = "";
      smtpForm.elements["from_email"].value = cachedSettings.smtp?.from_email || "";
      smtpForm.elements["smtp_encryption"].value = cachedSettings.smtp?.smtp_encryption || "tls";
    }
    if (smtpModal) smtpModal.hidden = false;
  });

  smtpCloseBtn?.addEventListener("click", () => {
    if (smtpModal) smtpModal.hidden = true;
  });

  smtpForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (smtpError) smtpError.hidden = true;
    if (smtpSubmit) smtpSubmit.disabled = true;

    try {
      const formData = new FormData(smtpForm);
      formData.set("action", "save_smtp");

      const res = await fetch(`${getBasePath()}api/settings.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to save SMTP settings.");
      }

      await loadSettings();
      if (smtpModal) smtpModal.hidden = true;
      await showAppModal("SMTP Settings Saved", "Your SMTP server settings have been updated.");
    } catch (err) {
      if (smtpError) {
        smtpError.textContent = err.message || "Failed to save SMTP settings.";
        smtpError.hidden = false;
      }
    } finally {
      if (smtpSubmit) smtpSubmit.disabled = false;
    }
  });

  smtpTestForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (smtpTestError) smtpTestError.hidden = true;
    if (smtpTestSubmit) smtpTestSubmit.disabled = true;
    const origText = smtpTestSubmit?.textContent;
    if (smtpTestSubmit) smtpTestSubmit.textContent = "Sending test email...";

    try {
      const formData = new FormData(smtpTestForm);
      formData.set("action", "test_smtp");

      const res = await fetch(`${getBasePath()}api/settings.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Test email failed.");
      }

      await showAppModal("Test Email Sent", data.message || "Check your recipient inbox to confirm delivery.");
    } catch (err) {
      if (smtpTestError) {
        smtpTestError.textContent = err.message || "Test email failed.";
        smtpTestError.hidden = false;
      }
    } finally {
      if (smtpTestSubmit) {
        smtpTestSubmit.disabled = false;
        smtpTestSubmit.textContent = origText;
      }
    }
  });

  // SMS Modal
  openSmsBtn?.addEventListener("click", () => {
    if (smsError) smsError.hidden = true;
    if (smsForm) {
      smsForm.elements["api_url"].value = cachedSettings.sms?.api_url || "https://megasms.co.tz/api/v1";
      smsForm.elements["api_key"].value = "";
      smsForm.elements["sender_id"].value = cachedSettings.sms?.sender_id || "MEGASMS";
    }
    if (smsModal) smsModal.hidden = false;
  });

  smsCloseBtn?.addEventListener("click", () => {
    if (smsModal) smsModal.hidden = true;
  });

  smsForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (smsError) smsError.hidden = true;
    if (smsSubmit) smsSubmit.disabled = true;

    try {
      const formData = new FormData(smsForm);
      formData.set("action", "save_sms");

      const res = await fetch(`${getBasePath()}api/settings.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to save SMS settings.");
      }

      await loadSettings();
      if (smsModal) smsModal.hidden = true;
      await showAppModal("SMS Settings Saved", "MegaSMS gateway settings have been updated.");
    } catch (err) {
      if (smsError) {
        smsError.textContent = err.message || "Failed to save SMS settings.";
        smsError.hidden = false;
      }
    } finally {
      if (smsSubmit) smsSubmit.disabled = false;
    }
  });

  smsTestForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (smsTestError) smsTestError.hidden = true;
    if (smsTestSubmit) smsTestSubmit.disabled = true;
    const origText = smsTestSubmit?.textContent;
    if (smsTestSubmit) smsTestSubmit.textContent = "Sending test SMS...";

    try {
      const formData = new FormData(smsTestForm);
      formData.set("action", "test_sms");

      const res = await fetch(`${getBasePath()}api/settings.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Test SMS failed.");
      }

      await showAppModal("Test SMS Sent", data.message || "Check the mobile handset for delivery.");
    } catch (err) {
      if (smsTestError) {
        smsTestError.textContent = err.message || "Test SMS failed.";
        smsTestError.hidden = false;
      }
    } finally {
      if (smsTestSubmit) {
        smsTestSubmit.disabled = false;
        smsTestSubmit.textContent = origText;
      }
    }
  });

  // Sender ID Modal
  const openSenderIdModal = () => {
    if (senderIdError) senderIdError.hidden = true;
    senderIdForm?.reset();
    renderSenderIdRequests(cachedSettings.sender_id_requests || []);
    if (senderIdModal) senderIdModal.hidden = false;
  };

  openSenderIdBtn?.addEventListener("click", openSenderIdModal);
  openSenderIdFromSmsBtn?.addEventListener("click", () => {
    if (smsModal) smsModal.hidden = true;
    openSenderIdModal();
  });

  senderIdCloseBtn?.addEventListener("click", () => {
    if (senderIdModal) senderIdModal.hidden = true;
  });

  senderIdForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (senderIdError) senderIdError.hidden = true;
    if (senderIdSubmit) senderIdSubmit.disabled = true;

    try {
      const formData = new FormData(senderIdForm);
      formData.set("action", "request_sender_id");

      const res = await fetch(`${getBasePath()}api/settings.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to submit Sender ID request.");
      }

      senderIdForm.reset();
      await loadSettings();
      await showAppModal("Request Submitted", data.message || "Your Sender ID request was submitted to MegaSMS for telecom operator approval.");
    } catch (err) {
      if (senderIdError) {
        senderIdError.textContent = err.message || "Failed to submit request.";
        senderIdError.hidden = false;
      }
    } finally {
      if (senderIdSubmit) senderIdSubmit.disabled = false;
    }
  });

  // Language Modal
  openLanguageBtn?.addEventListener("click", () => {
    updateLanguageLabel();
    if (languageModal) languageModal.hidden = false;
  });

  languageCloseBtn?.addEventListener("click", () => {
    if (languageModal) languageModal.hidden = true;
  });

  langChoiceButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const lang = btn.dataset.langChoice;
      if (!lang) return;
      await setLanguage(lang);
      updateLanguageLabel();
      if (languageModal) languageModal.hidden = true;
      const langTitle = lang === "sw" ? "Lugha Imebadilishwa" : "Language Changed";
      const langDesc = lang === "sw" ? "Mfumo sasa unatumia Kiswahili." : "Application language updated to English.";
      await showAppModal(langTitle, langDesc);
    });
  });

  // Initial load
  updateLanguageLabel();
  loadSettings();
};

const setupCompanyUsersPage = () => {
  const page = document.querySelector("[data-company-users-page]");
  if (!page) return;

  const usersCountLabel = document.querySelector("[data-system-users-count]");
  const usersList = document.querySelector("[data-company-users-list]");
  const usersEmpty = document.querySelector("[data-company-users-empty]");
  const searchInput = document.querySelector("[data-company-users-search]");
  const openCreateButtons = document.querySelectorAll("[data-open-create-user]");

  // Details Modal
  const detailModal = document.querySelector("[data-user-detail-modal]");
  const detailCloseBtn = document.querySelector("[data-user-detail-close]");
  const detailAvatar = document.querySelector("[data-user-detail-avatar]");
  const detailName = document.querySelector("[data-user-detail-name]");
  const detailMeta = document.querySelector("[data-user-detail-meta]");
  const detailRole = document.querySelector("[data-user-detail-role]");
  const detailStatus = document.querySelector("[data-user-detail-status]");
  const detailPhone = document.querySelector("[data-user-detail-phone]");
  const detailEmail = document.querySelector("[data-user-detail-email]");
  const detailSalary = document.querySelector("[data-user-detail-salary]");
  const detailTin = document.querySelector("[data-user-detail-tin]");
  const detailNida = document.querySelector("[data-user-detail-nida]");
  const detailNssf = document.querySelector("[data-user-detail-nssf]");
  const detailHeslb = document.querySelector("[data-user-detail-heslb]");
  const detailCreatedAt = document.querySelector("[data-user-detail-created-at]");
  const detailEditBtn = document.querySelector("[data-user-detail-edit-btn]");
  const detailDeleteBtn = document.querySelector("[data-user-detail-delete-btn]");

  // Create Modal
  const createModal = document.querySelector("[data-user-create-modal]");
  const createCloseBtn = document.querySelector("[data-user-create-close]");
  const createForm = document.querySelector("[data-user-create-form]");
  const createError = document.querySelector("[data-user-create-error]");
  const createSubmit = document.querySelector("[data-user-create-submit]");
  const createSalary = document.querySelector("[data-user-create-salary]");
  const createRole = document.querySelector("[data-create-user-role]");
  const createAdvancedToggle = document.querySelector("[data-user-create-advanced-toggle]");
  const createAdvancedPanel = document.querySelector("[data-user-create-advanced]");

  // Edit Modal
  const editModal = document.querySelector("[data-user-edit-modal]");
  const editCloseBtn = document.querySelector("[data-user-edit-close]");
  const editForm = document.querySelector("[data-user-edit-form]");
  const editError = document.querySelector("[data-user-edit-error]");
  const editSubmit = document.querySelector("[data-user-edit-submit]");
  const editId = document.querySelector("[data-edit-user-id]");
  const editFullName = document.querySelector("[data-edit-user-fullname]");
  const editPhone = document.querySelector("[data-edit-user-phone]");
  const editEmail = document.querySelector("[data-edit-user-email]");
  const editPhoto = document.querySelector("[data-edit-user-photo]");
  const editRole = document.querySelector("[data-edit-user-role]");
  const editStatus = document.querySelector("[data-edit-user-status]");
  const editSalary = document.querySelector("[data-edit-user-salary]");
  const editTin = document.querySelector("[data-edit-user-tin]");
  const editNida = document.querySelector("[data-edit-user-nida]");
  const editNssf = document.querySelector("[data-edit-user-nssf]");
  const editHeslb = document.querySelector("[data-edit-user-heslb]");
  const editPassword = document.querySelector("[data-edit-user-password]");
  const editAdvancedToggle = document.querySelector("[data-user-edit-advanced-toggle]");
  const editAdvancedPanel = document.querySelector("[data-user-edit-advanced]");

  let cachedUsers = [];
  let availableRoles = [];
  let currentUser = null;
  const currency = getStoredBusinessState().selectedBusiness?.currency || "TZS";

  attachThousandsFormatting(createSalary);
  attachThousandsFormatting(editSalary);

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr.replace(" ", "T"));
      return isNaN(d.getTime()) ? dateStr : ZipooDates.day(d);
    } catch {
      return dateStr;
    }
  };

  const formatSalary = (amount) => {
    const value = Number(amount || 0);
    if (!value) return "-";
    return `${currency} ${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  };

  const userInitial = (user) => (user.full_name ? user.full_name.trim().charAt(0).toUpperCase() : "U");

  const setUserAvatar = (avatar, user) => {
    if (!avatar) return;
    avatar.replaceChildren();
    avatar.style.backgroundImage = "";
    avatar.classList.remove("has-photo");
    if (user?.photo_path) {
      const img = document.createElement("img");
      img.src = user.photo_path;
      img.alt = user.full_name ? `${user.full_name} photo` : "User photo";
      avatar.classList.add("has-photo");
      avatar.append(img);
      return;
    }
    avatar.textContent = userInitial(user || {});
  };

  const setAdvancedPanel = (panel, toggle, open) => {
    if (!panel || !toggle) return;
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "Hide advanced" : "Show advanced";
  };

  const valueOrDash = (value) => String(value || "").trim() || "-";
  const isCheckedValue = (value) => ["1", "yes", "true", "on"].includes(String(value || "").trim().toLowerCase());
  const roleLabel = (slug) => {
    const role = availableRoles.find((item) => item.slug === slug);
    return role?.name || String(slug || "viewer").replace(/_/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
  };

  const renderRoleOptions = () => {
    const roles = availableRoles.filter((role) => role.slug !== "superAdmin");
    [createRole, editRole].forEach((select) => {
      if (!select || !roles.length) return;
      const current = select.value || "viewer";
      select.replaceChildren(...roles.map((role) => {
        const option = document.createElement("option");
        option.value = role.slug;
        option.textContent = role.name;
        return option;
      }));
      select.value = roles.some((role) => role.slug === current) ? current : "viewer";
    });
  };

  const renderUsersList = (users = []) => {
    if (usersCountLabel) {
      usersCountLabel.textContent = `${users.length} ${users.length === 1 ? "user" : "users"}`;
    }

    if (!users || !users.length) {
      if (usersList) usersList.replaceChildren();
      if (usersEmpty) usersEmpty.hidden = false;
      return;
    }

    if (usersEmpty) usersEmpty.hidden = true;

    usersList?.replaceChildren(...users.map((user) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "settings-list-row user-row";
      row.dataset.userId = String(user.id);
      row.style.display = "flex";
      row.style.alignItems = "center";
      row.style.justifyContent = "space-between";
      row.style.width = "100%";
      row.style.padding = "12px 14px";
      row.style.background = "#fff";
      row.style.border = "1px solid var(--color-line)";
      row.style.borderRadius = "10px";
      row.style.cursor = "pointer";

      const left = document.createElement("div");
      left.style.display = "flex";
      left.style.alignItems = "center";
      left.style.gap = "10px";
      left.style.textAlign = "left";

      const avatar = document.createElement("div");
      avatar.className = "customer-avatar";
      avatar.style.width = "36px";
      avatar.style.height = "36px";
      avatar.style.fontSize = "0.9rem";
      setUserAvatar(avatar, user);

      const info = document.createElement("div");
      const name = document.createElement("div");
      name.style.fontWeight = "800";
      name.style.color = "var(--color-navy)";
      name.style.fontSize = "0.92rem";
      name.textContent = user.full_name;

      const sub = document.createElement("div");
      sub.style.fontSize = "0.78rem";
      sub.style.color = "var(--color-muted)";
      sub.textContent = `${user.phone} • ${roleLabel(user.role)}`;

      info.append(name, sub);
      left.append(avatar, info);

      const right = document.createElement("div");
      right.style.display = "flex";
      right.style.alignItems = "center";
      right.style.gap = "8px";

      const statusBadge = document.createElement("span");
      statusBadge.className = `badge-status ${user.status === "active" ? "approved" : "rejected"}`;
      statusBadge.textContent = user.status;

      const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      chevron.setAttribute("viewBox", "0 0 512 512");
      chevron.setAttribute("aria-hidden", "true");
      chevron.style.width = "16px";
      chevron.style.height = "16px";
      chevron.style.stroke = "var(--color-muted)";
      chevron.style.fill = "none";
      chevron.style.strokeWidth = "32";
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "M184 112l144 144-144 144");
      chevron.append(path);

      right.append(statusBadge, chevron);
      row.append(left, right);

      row.addEventListener("click", () => openUserDetail(user));
      return row;
    }));
  };

  const loadUsers = async (query = "") => {
    try {
      const url = query ? `${getBasePath()}api/company-users.php?q=${encodeURIComponent(query)}` : `${getBasePath()}api/company-users.php`;
      const res = await fetch(url);
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !data.ok) return;

      cachedUsers = Array.isArray(data.users) ? data.users : [];
      availableRoles = Array.isArray(data.roles) ? data.roles : availableRoles;
      renderRoleOptions();
      renderUsersList(cachedUsers);
    } catch {
      // Quiet fail if network/api is offline
    }
  };

  const openUserDetail = (user) => {
    currentUser = user;
    setUserAvatar(detailAvatar, user);
    if (detailName) detailName.textContent = user.full_name || "-";
    if (detailMeta) {
      detailMeta.textContent = `${roleLabel(user.role)} • ${user.status.toUpperCase()}`;
    }
    if (detailRole) detailRole.textContent = roleLabel(user.role);
    if (detailStatus) {
      detailStatus.innerHTML = `<span class="badge-status ${user.status === "active" ? "approved" : "rejected"}">${user.status}</span>`;
    }
    if (detailPhone) detailPhone.textContent = user.phone || "-";
    if (detailEmail) detailEmail.textContent = user.email || "-";
    if (detailSalary) detailSalary.textContent = formatSalary(user.monthly_salary);
    if (detailTin) detailTin.textContent = valueOrDash(user.tin);
    if (detailNida) detailNida.textContent = valueOrDash(user.nida);
    if (detailNssf) detailNssf.textContent = valueOrDash(user.nssf);
    if (detailHeslb) detailHeslb.textContent = isCheckedValue(user.heslb) ? "Yes" : "No";
    if (detailCreatedAt) detailCreatedAt.textContent = formatDate(user.created_at);

    if (detailModal) detailModal.hidden = false;
  };

  const closeUserDetail = () => {
    if (detailModal) detailModal.hidden = true;
    currentUser = null;
  };

  const openCreateModal = () => {
    if (createError) createError.hidden = true;
    createForm?.reset();
    setAdvancedPanel(createAdvancedPanel, createAdvancedToggle, false);
    if (createModal) createModal.hidden = false;
    createForm?.querySelector('input[name="full_name"]')?.focus();
  };

  const closeCreateModal = () => {
    if (createModal) createModal.hidden = true;
    if (createError) createError.hidden = true;
  };

  const openEditModal = (user = currentUser) => {
    if (!user) return;
    currentUser = user;
    if (editError) editError.hidden = true;
    if (editId) editId.value = String(user.id);
    if (editFullName) editFullName.value = user.full_name || "";
    if (editPhone) editPhone.value = user.phone || "";
    if (editEmail) editEmail.value = user.email || "";
    if (editPhoto) editPhoto.value = "";
    renderRoleOptions();
    if (editRole) editRole.value = user.role || "viewer";
    if (editStatus) editStatus.value = user.status || "active";
    if (editSalary) editSalary.value = user.monthly_salary ? groupThousands(String(user.monthly_salary)) : "";
    if (editTin) editTin.value = user.tin || "";
    if (editNida) editNida.value = user.nida || "";
    if (editNssf) editNssf.value = user.nssf || "";
    if (editHeslb) editHeslb.checked = isCheckedValue(user.heslb);
    if (editPassword) editPassword.value = "";
    const hasAdvancedValues = [user.tin, user.nida, user.nssf, user.heslb].some((value) => String(value || "").trim() !== "");
    setAdvancedPanel(editAdvancedPanel, editAdvancedToggle, hasAdvancedValues);
    if (editModal) editModal.hidden = false;
    editFullName?.focus();
  };

  const closeEditModal = () => {
    if (editModal) editModal.hidden = true;
    if (editError) editError.hidden = true;
  };

  // Event handlers
  openCreateButtons.forEach((btn) => btn.addEventListener("click", openCreateModal));
  createCloseBtn?.addEventListener("click", closeCreateModal);
  detailCloseBtn?.addEventListener("click", closeUserDetail);
  editCloseBtn?.addEventListener("click", closeEditModal);
  createAdvancedToggle?.addEventListener("click", () => {
    setAdvancedPanel(createAdvancedPanel, createAdvancedToggle, Boolean(createAdvancedPanel?.hidden));
  });
  editAdvancedToggle?.addEventListener("click", () => {
    setAdvancedPanel(editAdvancedPanel, editAdvancedToggle, Boolean(editAdvancedPanel?.hidden));
  });

  detailEditBtn?.addEventListener("click", () => {
    const userToEdit = currentUser;
    if (detailModal) detailModal.hidden = true;
    openEditModal(userToEdit);
  });

  detailDeleteBtn?.addEventListener("click", async () => {
    if (!currentUser) return;
    const userToDelete = currentUser;
    const confirmed = await showConfirmModal({
      title: "Delete User",
      message: `Are you sure you want to delete user "${userToDelete.full_name}"? They will no longer have access to this company.`,
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
      danger: true,
    });
    if (!confirmed) return;

    detailDeleteBtn.disabled = true;
    try {
      const formData = new FormData();
      formData.set("action", "delete");
      formData.set("user_id", String(userToDelete.id));

      const res = await fetch(`${getBasePath()}api/company-users.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to delete user.");
      }

      closeUserDetail();
      await loadUsers(searchInput?.value || "");
      await showAppModal("User Deleted", `User "${userToDelete.full_name}" has been removed from this company.`);
    } catch (err) {
      await showAppModal("Error", err.message || "Could not delete user.");
    } finally {
      detailDeleteBtn.disabled = false;
    }
  });

  createForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (createError) createError.hidden = true;
    if (createSubmit) createSubmit.disabled = true;

    try {
      const formData = new FormData(createForm);
      formData.set("action", "create");

      const res = await fetch(`${getBasePath()}api/company-users.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to add user.");
      }

      closeCreateModal();
      createForm.reset();
      await loadUsers(searchInput?.value || "");
      if (data.user) {
        openUserDetail(data.user);
      }
      await showAppModal("User Added", `${data.user?.full_name || "User"} can now log in and access this company.`);
    } catch (err) {
      if (createError) {
        createError.textContent = err.message || "Failed to add user.";
        createError.hidden = false;
      }
    } finally {
      if (createSubmit) createSubmit.disabled = false;
    }
  });

  editForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (editError) editError.hidden = true;
    if (editSubmit) editSubmit.disabled = true;

    try {
      const formData = new FormData(editForm);
      formData.set("action", "update");

      const res = await fetch(`${getBasePath()}api/company-users.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to update user.");
      }

      closeEditModal();
      await loadUsers(searchInput?.value || "");
      if (data.user) {
        openUserDetail(data.user);
      }
      await showAppModal("User Updated", "User details updated successfully.");
    } catch (err) {
      if (editError) {
        editError.textContent = err.message || "Failed to update user.";
        editError.hidden = false;
      }
    } finally {
      if (editSubmit) editSubmit.disabled = false;
    }
  });

  let searchTimeout;
  searchInput?.addEventListener("input", (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      loadUsers(e.target.value.trim());
    }, 250);
  });

  // Initial load
  loadUsers();
};

const setupRolesPage = () => {
  const page = document.querySelector("[data-roles-page]");
  if (!page) return;

  const list = document.querySelector("[data-roles-list]");
  const empty = document.querySelector("[data-roles-empty]");
  const pageError = document.querySelector("[data-roles-error]");
  const modal = document.querySelector("[data-role-edit-modal]");
  const closeBtn = document.querySelector("[data-role-edit-close]");
  const form = document.querySelector("[data-role-edit-form]");
  const title = document.querySelector("[data-role-edit-title]");
  const roleIdInput = document.querySelector("[data-role-edit-id]");
  const roleNameInput = document.querySelector("[data-role-edit-name]");
  const groupsWrap = document.querySelector("[data-role-permission-groups]");
  const editError = document.querySelector("[data-role-edit-error]");
  const submitBtn = document.querySelector("[data-role-edit-submit]");

  let roles = [];
  let permissions = {};
  let currentRole = null;

  const groupedPermissions = () => {
    const groups = new Map();
    Object.entries(permissions || {}).forEach(([key, meta]) => {
      const groupName = Array.isArray(meta) ? meta[0] : "Other";
      const label = Array.isArray(meta) ? meta[1] : key;
      if (!groups.has(groupName)) groups.set(groupName, []);
      groups.get(groupName).push({ key, label });
    });
    return [...groups.entries()];
  };

  const rolePermissionText = (role) => {
    if (role.slug === "superAdmin") return "Full owner access";
    const count = Array.isArray(role.permissions) ? role.permissions.length : 0;
    return `${count} ${count === 1 ? "permission" : "permissions"}`;
  };

  const renderRoles = () => {
    if (!roles.length) {
      list?.replaceChildren();
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;

    list?.replaceChildren(...roles.map((role) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "settings-list-row user-row";
      row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:12px 14px;background:#fff;border:1px solid var(--color-line);border-radius:10px;cursor:pointer;text-align:left;";
      row.disabled = role.slug === "superAdmin";

      const left = document.createElement("div");
      left.style.minWidth = "0";
      const name = document.createElement("div");
      name.style.cssText = "font-weight:800;color:var(--color-navy);font-size:0.94rem;";
      name.textContent = role.name;
      const meta = document.createElement("div");
      meta.style.cssText = "margin-top:4px;color:var(--color-muted);font-size:0.78rem;font-weight:700;";
      meta.textContent = role.description || rolePermissionText(role);
      left.append(name, meta);

      const right = document.createElement("div");
      right.style.cssText = "display:flex;align-items:center;gap:8px;flex:0 0 auto;";
      const badge = document.createElement("span");
      badge.className = `badge-status ${role.slug === "superAdmin" ? "approved" : "pending"}`;
      badge.textContent = rolePermissionText(role);
      right.append(badge);
      if (role.slug !== "superAdmin") {
        const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        chevron.setAttribute("viewBox", "0 0 512 512");
        chevron.setAttribute("aria-hidden", "true");
        chevron.style.cssText = "width:16px;height:16px;stroke:var(--color-muted);fill:none;stroke-width:32;";
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", "M184 112l144 144-144 144");
        chevron.append(path);
        right.append(chevron);
      }

      row.append(left, right);
      if (role.slug !== "superAdmin") {
        row.addEventListener("click", () => openRoleModal(role));
      }
      return row;
    }));
  };

  const openRoleModal = (role) => {
    currentRole = role;
    if (editError) editError.hidden = true;
    if (title) title.textContent = `Edit ${role.name}`;
    if (roleIdInput) roleIdInput.value = String(role.id);
    if (roleNameInput) roleNameInput.value = role.name || "";
    const selected = new Set(role.permissions || []);

    groupsWrap?.replaceChildren(...groupedPermissions().map(([groupName, items]) => {
      const section = document.createElement("section");
      section.className = "settings-subcard";
      const heading = document.createElement("h4");
      heading.className = "settings-subcard-title";
      heading.textContent = groupName;
      const controls = document.createElement("div");
      controls.style.cssText = "display:grid;gap:8px;margin-top:10px;";
      controls.append(...items.map((item) => {
        const label = document.createElement("label");
        label.className = "switch-row";
        const text = document.createElement("span");
        text.className = "switch-label";
        text.textContent = item.label;
        const shell = document.createElement("span");
        shell.className = "switch";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.name = "permissions[]";
        input.value = item.key;
        input.checked = selected.has(item.key);
        const track = document.createElement("span");
        track.className = "switch-track";
        const thumb = document.createElement("span");
        thumb.className = "switch-thumb";
        track.append(thumb);
        shell.append(input, track);
        label.append(text, shell);
        return label;
      }));
      section.append(heading, controls);
      return section;
    }));

    if (modal) modal.hidden = false;
    roleNameInput?.focus();
  };

  const closeRoleModal = () => {
    if (modal) modal.hidden = true;
    if (editError) editError.hidden = true;
    currentRole = null;
  };

  const loadRoles = async () => {
    try {
      if (pageError) pageError.hidden = true;
      const res = await fetch(`${getBasePath()}api/roles.php`);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Unable to load roles.");
      }
      roles = Array.isArray(data.roles) ? data.roles : [];
      permissions = data.permissions || {};
      renderRoles();
    } catch (err) {
      if (pageError) {
        pageError.textContent = err.message || "Unable to load roles.";
        pageError.hidden = false;
      }
    }
  };

  closeBtn?.addEventListener("click", closeRoleModal);
  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentRole) return;
    if (editError) editError.hidden = true;
    if (submitBtn) submitBtn.disabled = true;

    try {
      const body = new FormData(form);
      body.set("action", "save");
      const res = await fetch(`${getBasePath()}api/roles.php`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Unable to save role.");
      }
      roles = Array.isArray(data.roles) ? data.roles : roles;
      renderRoles();
      closeRoleModal();
      await showAppModal("Role Updated", "Role permissions have been updated.");
    } catch (err) {
      if (editError) {
        editError.textContent = err.message || "Unable to save role.";
        editError.hidden = false;
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  loadRoles();
};

const setupBillingPage = () => {
  const page = document.querySelector("[data-billing-page]");
  if (!page) return;

  const q = (name) => page.querySelector(`[data-${name}]`);
  const hero = q("billing-hero");
  const plansEl = q("billing-plans");
  const monthsEl = q("billing-months");
  const pageError = q("billing-error");
  const t = (en, sw) => getSavedLanguage() === "sw" ? sw : en;
  const money = (value) => `TZS ${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const STATUS = {
    paid: ["Paid", "Imelipwa", "approved"],
    pending_payment: ["Not paid", "Haijalipwa", "rejected"],
    pending_review: ["Under review", "Inakaguliwa", "pending"],
    cancelled: ["Cancelled", "Imefutwa", "rejected"],
    failed: ["Failed", "Imeshindikana", "rejected"],
    draft: ["Draft", "Rasimu", "pending"],
  };
  const MONTHS = {
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    sw: ["Januari", "Februari", "Machi", "Aprili", "Mei", "Juni", "Julai", "Agosti", "Septemba", "Oktoba", "Novemba", "Desemba"],
  };
  let data = null;
  let tab = location.hash === "#sms" ? "sms" : "plan";
  let year = 0;
  // A month has its own page, addressed as #m-YYYY-MM so the phone's back button works.
  const monthInUrl = () => location.hash.match(/^#m-(\d{4}-(?:0[1-9]|1[0-2]))$/)?.[1] || "";
  let cameFromList = false;

  const isOpen = (invoice) => ["pending_payment", "pending_review"].includes(invoice.status);
  const breakdown = (quote) => {
    if (!quote) return "";
    const lines = [[`${quote.plan} ${t("plan", "kifurushi")}`, quote.base]];
    for (const mod of quote.modules || []) lines.push([`${mod.business} / ${mod.label}`, mod.price]);
    if (quote.extra_businesses) lines.push([`${quote.extra_businesses} ${t("extra businesses", "biashara za ziada")}`, quote.business_fee]);
    if (quote.extra_users) lines.push([`${quote.extra_users} ${t("extra users", "watumiaji wa ziada")}`, quote.user_fee]);
    lines.push([t("Monthly total", "Jumla kwa mwezi"), quote.total]);
    return lines.map(([label, value]) => `<div class="bill-line"><span>${esc(label)}</span><strong>${money(value)}</strong></div>`).join("");
  };

  const copy = async (text, button) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard API needs HTTPS; this covers plain HTTP and older WebViews.
      const area = document.createElement("textarea");
      area.value = text;
      document.body.append(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      if (!ok) return;
    }
    button.textContent = t("Copied", "Imenakiliwa");
    setTimeout(() => { button.textContent = t("Copy", "Nakili"); }, 1800);
  };

  const periodOf = (row) => String(row.due_date || row.created_at || "").slice(0, 7);
  const monthName = (period) => `${MONTHS[getSavedLanguage() === "sw" ? "sw" : "en"][Number(period.slice(5)) - 1]} - ${period.slice(0, 4)}`;
  const holdMessage = (sub, state) => state === "grace"
      ? t(`Pay by ${ZipooDates.day(sub.grace_until)} to avoid suspension.`, `Lipa kabla ya ${ZipooDates.day(sub.grace_until)} ili usisitishiwe huduma.`)
      : state === "suspended" && Number(sub.billing_hold)
        ? t("Your account is on hold. Pay your open bill to restore access.", "Akaunti imesitishwa. Lipa ankara iliyo wazi kuirejesha.")
        : ["suspended", "cancelled"].includes(state)
          ? t("Your account is on hold. Contact Zipoo support.", "Akaunti imesitishwa. Wasiliana na Zipoo.")
          : "";

  const renderHero = (sub, state, period, bills) => {
    q("billing-paybar").innerHTML = bills.some((row) => row.status === "pending_payment" && !row.payment_reference)
      ? `<button type="button" class="btn btn-primary full" data-lipa-open>${t("Pay", "Lipa")}</button>` : "";
    const alert = holdMessage(sub, state);
    const invoice = bills.find(isOpen);
    const elsewhere = (data.invoices || []).find(isOpen);
    const paid = bills.filter((row) => row.status === "paid");
    let html;
    if (invoice && invoice.payment_reference) {
      html = `<small>${t("Payment sent", "Malipo yametumwa")}</small><strong>${money(invoice.amount)}</strong>
        <p>${t("We are confirming reference", "Tunathibitisha kumbukumbu namba")} <b>${esc(invoice.payment_reference)}</b>. ${t("You do not need to pay again.", "Huhitaji kulipa tena.")}</p>
        <button type="button" class="btn btn-primary full" data-billing-refresh>${t("Check again", "Angalia tena")}</button>
        <p>${t("Wrong reference? Contact Zipoo support.", "Umekosea namba? Wasiliana na Zipoo.")}</p>`;
    } else if (invoice) {
      html = `<small>${t("Amount to pay", "Kiasi cha kulipa")}</small><strong>${money(invoice.amount)}</strong>
        <p>${t("Due", "Mwisho")} ${esc(ZipooDates.day(invoice.due_date) || "-")} · ${esc(invoice.invoice_number || "")}</p>`;
    } else if (paid.length) {
      html = `<strong>${t("Paid", "Imelipwa")}</strong><p>${money(paid.reduce((sum, row) => sum + Number(row.amount), 0))}</p>`;
    } else {
      html = `<strong>${t("No bill", "Hakuna ankara")}</strong>`;
    }
    // Only this month's page offers an early payment, and only when nothing else is open.
    if (!invoice && period === String(data.today).slice(0, 7)) {
      const total = Number(data.estimated_monthly_total || 0);
      const due = state !== "billing paused" && sub.next_due_date;
      if (elsewhere) {
        html += `<a class="btn btn-primary full" href="#m-${periodOf(elsewhere)}">${t("See unpaid bill", "Angalia ankara isiyolipwa")}</a>`;
      } else if (total) {
        html += `<p>${money(total)} ${t("per month", "kwa mwezi")}${due ? ` · ${t("next payment", "malipo yajayo")} ${esc(ZipooDates.day(due))}` : ""}</p>
          ${data.lipa_enabled && !["suspended", "cancelled"].includes(state) ? `<button type="button" class="btn btn-primary full" data-plan="${esc(sub.plan_id)}" data-total="${total}">${t("Pay a month now", "Lipa mwezi sasa")}</button>` : ""}`;
      }
    }
    hero.innerHTML = html + (alert ? `<p class="bill-alert" role="alert">${alert}</p>` : "");
  };

  const openOrder = () => (data.sms_orders || []).find(isOpen);
  const badge = (status) => {
    const [en, sw, cls] = STATUS[status] || [status, status, "pending"];
    return `<span class="badge-status ${cls}">${esc(t(en, sw))}</span>`;
  };

  const renderMonths = () => {
    const invoices = data.invoices || [];
    const [nowYear, nowMonth] = String(data.today).split("-").map(Number);
    const billYears = invoices.map((row) => Number(periodOf(row).slice(0, 4))).filter(Boolean);
    const first = Math.min(nowYear, ...billYears);
    const last = Math.max(nowYear, ...billYears);
    if (!year) year = nowYear;
    const years = [];
    for (let y = last; y >= first; y--) years.push(y);

    // Passed months of the year, plus any later month that already has a bill.
    const billMonths = invoices.filter((row) => periodOf(row).startsWith(`${year}-`)).map((row) => Number(periodOf(row).slice(5)));
    const top = Math.max(year < nowYear ? 12 : year === nowYear ? nowMonth : 0, ...billMonths);
    let html = "";
    for (let month = top; month >= 1; month--) {
      const period = `${year}-${String(month).padStart(2, "0")}`;
      const live = invoices.filter((row) => periodOf(row) === period && !["cancelled", "failed"].includes(row.status));
      const total = live.reduce((sum, row) => sum + Number(row.amount), 0);
      const state = live.find(isOpen) || live[0];
      const summary = live.length ? `<span><strong>${money(total)}</strong>${badge(state.status)}</span>` : `<span><small>${t("No bill", "Hakuna ankara")}</small></span>`;
      html += `<a class="bill-month" href="#m-${period}"><b>${MONTHS[getSavedLanguage() === "sw" ? "sw" : "en"][month - 1]}</b>${summary}</a>`;
    }
    monthsEl.innerHTML = `<div class="bill-head"><h2>${t("Bills", "Ankara")}</h2><select data-year aria-label="${t("Year", "Mwaka")}">${years.map((y) => `<option value="${y}"${y === year ? " selected" : ""}>${y}</option>`).join("")}</select></div><div class="bill-months">${html}</div>`;
  };

  const renderView = () => {
    const sub = data.subscription || {};
    const state = sub.billing_state || sub.status;
    const invoices = data.invoices || [];
    const open = invoices.find(isOpen);
    const period = tab === "plan" ? monthInUrl() : "";
    q("billing-tabs").hidden = Boolean(period);
    q("billing-list").hidden = Boolean(period);
    q("billing-month").hidden = !period;
    // The open month names the page.
    const heading = document.querySelector(".billing-page-shell .topbar h1");
    delete heading.dataset.i18nAutoText;
    heading.textContent = period ? `${monthName(period)} ${t("Invoice", "Ankara")}` : t("Billing & SMS Wallet", "Malipo na Pochi ya SMS");
    renderMonths();

    // The list stays months only, unless a bill there needs attention.
    const alert = q("billing-alert");
    const hidden = open && !periodOf(open).startsWith(`${year}-`);
    const message = holdMessage(sub, state) || (hidden ? `${t("Unpaid bill", "Ankara haijalipwa")}: ${monthName(periodOf(open))}` : "");
    alert.hidden = !message;
    alert.textContent = message;
    if (open) alert.href = `#m-${periodOf(open)}`;
    else alert.removeAttribute("href");

    const bills = period ? invoices.filter((row) => periodOf(row) === period) : [];
    if (!period) return;
    renderHero(sub, state, period, bills);

    // A billed month shows what that bill charged; this month without a bill shows the estimate.
    const billed = bills.find(isOpen) || bills.find((row) => row.status === "paid");
    let quote = null;
    if (billed) {
      try {
        quote = JSON.parse(billed.price_snapshot || "null");
      } catch { /* older invoice without a readable snapshot */ }
    } else if (period === String(data.today).slice(0, 7)) {
      quote = data.quote;
    }
    q("billing-charges").hidden = !quote;
    q("billing-breakdown").innerHTML = breakdown(quote);

    // Plan details belong to the current month only.
    const current = period === String(data.today).slice(0, 7);
    q("billing-extras").hidden = !current;
    q("billing-month").classList.toggle("single", !current);
  };

  const renderSms = () => {
    const order = openOrder();
    const balance = Number(data.sms_balance || 0).toLocaleString("en-US");
    const count = order && `${Number(order.sms_count).toLocaleString("en-US")} SMS · ${esc(order.order_number)}`;
    let html;
    if (order && order.payment_reference) {
      html = `<small>${t("Payment sent", "Malipo yametumwa")}</small><strong>${money(order.amount)}</strong>
        <p>${t("We are confirming reference", "Tunathibitisha kumbukumbu namba")} <b>${esc(order.payment_reference)}</b>. ${t("You do not need to pay again.", "Huhitaji kulipa tena.")}</p>
        <button type="button" class="btn btn-primary full" data-billing-refresh>${t("Check again", "Angalia tena")}</button>`;
    } else if (order) {
      html = `<small>${t("Amount to pay", "Kiasi cha kulipa")}</small><strong>${money(order.amount)}</strong><p>${count}</p>
        <button type="button" class="btn btn-outline full" data-cancel-order="${esc(order.id)}">${t("Cancel order", "Ghairi oda")}</button>`;
    } else {
      html = `<small>${t("SMS balance", "Salio la SMS")}</small><strong>${balance} SMS</strong>
        <p>${Number(data.sms_balance) > 0 ? t("Used for customer messages.", "Hutumika kutuma ujumbe kwa wateja.") : t("Buy SMS to keep sending customer messages.", "Nunua SMS ili uendelee kutuma ujumbe kwa wateja.")}</p>`;
    }
    q("sms-hero").innerHTML = html;
    q("sms-paybar").innerHTML = order && !order.payment_reference && order.status === "pending_payment"
      ? `<button type="button" class="btn btn-primary full" data-lipa-open>${t("Pay", "Lipa")}</button>` : "";

    const bundles = q("sms-bundles");
    bundles.hidden = Boolean(order);
    bundles.innerHTML = `<h2>${t("Buy SMS", "Nunua SMS")}</h2><div class="bill-list">${(data.sms_bundles || []).map((bundle) => `<div class="bill-row"><span><strong>${Number(bundle.sms_count).toLocaleString("en-US")} SMS</strong><small>${esc(bundle.name)}</small></span><div><strong>${money(bundle.price)}</strong>${data.lipa_enabled ? `<button type="button" class="btn btn-primary btn-sm" data-bundle="${esc(bundle.id)}" data-total="${esc(bundle.price)}">${t("Buy", "Nunua")}</button>` : ""}</div></div>`).join("") || `<p class="bill-empty">${t("No SMS bundles are available yet.", "Hakuna vifurushi vya SMS bado.")}</p>`}</div>`;

    q("sms-orders").innerHTML = `<h2>${t("SMS purchases", "Manunuzi ya SMS")}</h2><div class="bill-list">${(data.sms_orders || []).map((row) => `<div class="bill-row"><span><strong>${Number(row.sms_count).toLocaleString("en-US")} SMS</strong><small>${esc(ZipooDates.day(row.created_at))} · ${esc(row.order_number)}</small></span><div><strong>${money(row.amount)}</strong>${badge(row.status)}</div></div>`).join("") || `<p class="bill-empty">${t("No SMS purchases yet.", "Bado hujanunua SMS.")}</p>`}</div>`;
  };

  const sheet = q("lipa-sheet");
  const qrViewer = q("qr-viewer");
  // The full-screen Pay view for a month's bill or an SMS order: every Lipa number, then the reference.
  const openLipaSheet = () => {
    const sms = tab === "sms";
    const invoice = sms ? openOrder()
      : (data.invoices || []).find((row) => periodOf(row) === monthInUrl() && row.status === "pending_payment" && !row.payment_reference);
    if (!invoice || invoice.payment_reference || invoice.status !== "pending_payment") return;
    const detail = sms ? `${Number(invoice.sms_count).toLocaleString("en-US")} SMS · ${esc(invoice.order_number)}`
      : `${t("Due", "Mwisho")} ${esc(ZipooDates.day(invoice.due_date) || "-")} · ${esc(invoice.invoice_number || "")}`;
    const amount = money(Math.ceil(Number(invoice.amount)));
    const numbers = data.lipa_enabled ? data.lipa_numbers || [] : [];
    q("lipa-body").innerHTML = !numbers.length
      ? `<p class="bill-empty">${t("Lipa Namba payment is not available now. Contact Zipoo support.", "Malipo ya Lipa Namba hayapatikani kwa sasa. Wasiliana na Zipoo.")}</p>`
      : `<section class="bill-hero"><small>${t("Amount to pay", "Kiasi cha kulipa")}</small><strong>${amount}</strong><p>${detail}</p></section>
      <p class="bill-note">${t("Pay the full amount in one payment.", "Lipa kiasi chote kwa malipo mamoja.")}</p>
        ${numbers.map((item) => `<div class="bill-number">
          <div class="bill-number-head">
            <div><strong>${esc(item.network)} · ${esc(item.number)}</strong>${item.name ? `<p>${esc(item.name)}</p>` : ""}</div>
            <button type="button" class="btn btn-outline btn-sm" data-copy="${esc(item.number)}">${t("Copy", "Nakili")}</button>
          </div>
          ${item.qr_url ? `<button type="button" class="bill-qr-button" data-qr-zoom data-caption="${esc(item.network)} · ${esc(item.number)}"><img class="bill-qr" src="${esc(item.qr_url)}" alt="${esc(item.network)} QR"></button>` : ""}
        </div>`).join("")}
        <form class="bill-sheet-form">
          <input type="hidden" name="${sms ? "order_id" : "invoice_id"}" value="${esc(invoice.id)}">
          <label class="form-field"><span>${t("Payment reference from your SMS", "Namba ya muamala kutoka kwenye SMS")}</span>
            <input class="bill-ref" type="text" name="reference" maxlength="80" autocomplete="off" autocapitalize="characters" spellcheck="false" required></label>
          <p class="inline-error" hidden data-billing-reference-error></p>
          <button class="btn btn-primary full" type="submit">${t("Confirm payment", "Thibitisha malipo")}</button>
        </form>`;
    sheet.hidden = false;
  };

  const renderTabs = () => {
    q("billing-tabs").innerHTML = [["plan", t("Subscription", "Usajili")], ["sms", `SMS · ${Number(data.sms_balance || 0).toLocaleString("en-US")}`]]
      .map(([key, label]) => `<button type="button" role="tab" data-tab="${key}" aria-selected="${key === tab}">${label}</button>`).join("");
    page.querySelectorAll("[data-billing-panel]").forEach((panel) => { panel.hidden = panel.dataset.billingPanel !== tab; });
  };

  const render = () => {
    const sub = data.subscription || {};
    const invoice = (data.invoices || []).find(isOpen);
    renderTabs();
    renderView();
    renderSms();

    q("billing-stats").innerHTML = [
      [t("Businesses", "Biashara"), data.business_count || 0],
      [t("Users", "Watumiaji"), data.quote?.users ?? "-"],
    ].map(([label, value]) => `<div><small>${label}</small><strong>${esc(value)}</strong></div>`).join("");

    // A plan cannot change while an invoice is open.
    q("billing-fold='plans'").hidden = Boolean(invoice);
    plansEl.innerHTML = (data.plans || []).map((plan) => {
      const current = String(plan.id) === String(sub.plan_id || "");
      const free = Number(plan.estimate) === 0;
      const action = current ? `<span class="badge-status approved">${t("Current", "Unatumia")}</span>`
        : free ? `<small>${t("Contact support", "Wasiliana nasi")}</small>`
          : `<button type="button" class="btn btn-primary btn-sm" data-plan="${esc(plan.id)}" data-total="${esc(plan.estimate)}">${t("Choose", "Chagua")}</button>`;
      return `<div class="bill-row"><span><strong>${esc(plan.plan_name)}</strong><small>${t("Businesses", "Biashara")} ${Number(plan.business_limit)} · ${t("Users", "Watumiaji")} ${Number(plan.user_limit)} · SMS ${Number(plan.included_sms || 0).toLocaleString("en-US")}</small></span><div><strong>${money(plan.estimate)}</strong>${action}</div></div>`;
    }).join("") || `<p>${t("No plans are available yet.", "Hakuna vifurushi bado.")}</p>`;
  };

  const request = async (body) => {
    const res = await fetch(`${getBasePath()}api/billing.php`, body ? { method: "POST", body } : undefined);
    const json = await res.json();
    if (!res.ok || !json.ok) throw new Error(json.message || t("Unable to load billing.", "Imeshindikana kupakia malipo."));
    data = json;
    if (!year && monthInUrl()) year = Number(monthInUrl().slice(0, 4));
    pageError.hidden = true;
    render();
    return json;
  };

  const showError = (err) => {
    pageError.textContent = err.message;
    pageError.hidden = false;
    pageError.scrollIntoView({ block: "nearest" });
  };

  page.addEventListener("click", async (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.copy !== undefined) return copy(button.dataset.copy, button);
    if (button.dataset.lipaOpen !== undefined) return openLipaSheet();
    if (button.dataset.lipaClose !== undefined) { sheet.hidden = true; return; }
    if (button.dataset.qrZoom !== undefined) {
      const image = qrViewer.querySelector("img");
      image.src = button.querySelector("img").src;
      image.alt = button.querySelector("img").alt;
      qrViewer.querySelector("strong").textContent = button.dataset.caption;
      qrViewer.hidden = false;
      return;
    }
    if (button.dataset.qrViewer !== undefined) { qrViewer.hidden = true; return; }
    if (button.dataset.tab !== undefined) {
      tab = button.dataset.tab;
      history.replaceState(null, "", tab === "sms" ? "#sms" : location.pathname);
      renderTabs();
      return renderView();
    }
    if (button.dataset.bundle !== undefined || button.dataset.cancelOrder !== undefined) {
      const buying = button.dataset.bundle !== undefined;
      if (!buying && !(await showConfirmModal({
        title: t("Cancel order?", "Ghairi oda?"),
        message: t("Cancel only if you have not paid.", "Ghairi tu kama hujalipa."),
        confirmLabel: t("Cancel order", "Ghairi oda"),
        cancelLabel: t("Back", "Rudi"),
      }))) return;
      const body = new FormData();
      body.set("action", buying ? "buy_sms" : "cancel_sms_order");
      if (buying) {
        body.set("bundle_id", button.dataset.bundle);
        body.set("expected_total", button.dataset.total);
      } else {
        body.set("order_id", button.dataset.cancelOrder);
      }
      button.disabled = true;
      return request(body).then(() => {
        page.scrollTo({ top: 0, behavior: "smooth" });
        if (buying) openLipaSheet();
      }).catch((err) => {
        button.disabled = false;
        showError(err);
      });
    }
    if (button.dataset.billingRefresh !== undefined) {
      button.disabled = true;
      return request().catch(showError).finally(() => { button.disabled = false; });
    }
    if (button.dataset.plan === undefined) return;
    const ok = await showConfirmModal({
      title: t("Create invoice?", "Tengeneza ankara?"),
      message: t(`You will pay ${money(button.dataset.total)}. The plan cannot be changed while this invoice is open.`, `Utalipa ${money(button.dataset.total)}. Huwezi kubadili kifurushi ankara hii ikiwa wazi.`),
      confirmLabel: t("Continue", "Endelea"),
      cancelLabel: t("Cancel", "Ghairi"),
    });
    if (!ok) return;
    button.disabled = true;
    const body = new FormData();
    body.set("action", "choose_plan");
    body.set("plan_id", button.dataset.plan);
    body.set("expected_total", button.dataset.total);
    try {
      await request(body);
      page.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      button.disabled = false;
      showError(err);
    }
  });

  page.addEventListener("change", (event) => {
    if (event.target.dataset.year === undefined) return;
    year = Number(event.target.value);
    renderMonths();
  });
  window.addEventListener("hashchange", (event) => {
    cameFromList = Boolean(monthInUrl()) && !new URL(event.oldURL).hash.startsWith("#m-");
    sheet.hidden = true;
    qrViewer.hidden = true;
    if (!data) return;
    const period = monthInUrl();
    if (period) year = Number(period.slice(0, 4));
    renderView();
    page.scrollTo(0, 0);
  });
  // On a month page the header arrow returns to the months, not to Settings.
  document.querySelector(".billing-page-shell .topbar a")?.addEventListener("click", (event) => {
    if (!monthInUrl()) return;
    event.preventDefault();
    if (cameFromList) return history.back();
    history.replaceState(null, "", location.pathname);
    renderView();
  });

  page.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    const error = form.querySelector("[data-billing-reference-error]");
    const submit = form.querySelector("[type='submit']");
    const body = new FormData(form);
    body.set("action", body.has("order_id") ? "submit_sms_reference" : "submit_lipa_reference");
    error.hidden = true;
    submit.disabled = true;
    try {
      const json = await request(body);
      sheet.hidden = true;
      page.scrollTo({ top: 0, behavior: "smooth" });
      const approved = json.outcome?.outcome === "approved";
      await showAppModal(approved ? t("Payment confirmed", "Malipo yamethibitishwa") : t("Payment sent", "Malipo yametumwa"), json.message);
    } catch (err) {
      error.textContent = err.message;
      error.hidden = false;
      submit.disabled = false;
    }
  });

  request().catch((err) => {
    hero.innerHTML = `<button type="button" class="btn btn-primary full" data-billing-refresh>${t("Try again", "Jaribu tena")}</button>`;
    showError(err);
  });
};

const setupLocationSelects = async () => {
  const regionSelect = document.querySelector('[data-location-select="region"]');
  const districtSelect = document.querySelector('[data-location-select="district"]');
  if (!regionSelect || !districtSelect) {
    return;
  }

  const response = await fetch(`${getBasePath()}api/locations.php`);
  if (!response.ok) {
    return;
  }

  const payload = await response.json();
  const regions = Array.isArray(payload.regions) ? payload.regions : [];
  const regionInput = regionSelect.querySelector("[data-search-select-value]");
  const districtInput = districtSelect.querySelector("[data-search-select-value]");

  const updateDistricts = () => {
    const region = regions.find((item) => item.value === regionInput.value);
    setSearchSelectOptions(districtSelect, region?.districts || [], "register.district");
  };

  setSearchSelectOptions(regionSelect, regions, "register.region");
  regionInput.addEventListener("change", () => {
    districtInput.value = "";
    districtInput.removeAttribute("value");
    updateDistricts();
  });
  updateDistricts();
};

const setupPasswordTools = () => {
  document.querySelectorAll("[data-password-field]").forEach((field) => {
    const input = field.querySelector("input");
    const valid = field.querySelector("[data-password-valid]");
    const toggle = field.querySelector("[data-password-toggle]");
    const eye = toggle?.querySelector(".icon-eye");
    const eyeOff = toggle?.querySelector(".icon-eye-off");

    input?.addEventListener("input", () => {
      if (valid) {
        valid.hidden = Boolean(registrationPasswordError(input.value));
      }
    });

    toggle?.addEventListener("click", () => {
      const shouldShow = input.type === "password";
      input.type = shouldShow ? "text" : "password";
      toggle.setAttribute("aria-label", shouldShow ? "Hide password" : "Show password");
      if (eye && eyeOff) {
        eye.hidden = shouldShow;
        eyeOff.hidden = !shouldShow;
      }
      input.focus();
    });
  });
};

const setupLoginFlow = () => {
  const form = document.querySelector("[data-login-flow]");
  if (!form) {
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  const error = form.querySelector("[data-login-error]");
  const status = form.querySelector("[data-login-status]");

  const showError = (message) => {
    if (error) {
      error.textContent = message;
      error.hidden = false;
    }
    if (status) {
      status.hidden = true;
    }
  };

  const clearMessages = () => {
    if (error) {
      error.hidden = true;
    }
    if (status) {
      status.hidden = true;
    }
  };

  const loginInput = form.querySelector('input[name="login"]');
  const passwordInput = form.querySelector('input[name="password"]');
  const rememberCheckbox = form.querySelector('input[name="remember"]');

  // Restore remembered phone/email if previously saved
  const rememberedLogin = localStorage.getItem("zipoo.rememberedLogin");
  if (rememberedLogin && loginInput) {
    loginInput.value = rememberedLogin;
    if (rememberCheckbox) {
      rememberCheckbox.checked = true;
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessages();

    const loginVal = loginInput?.value.trim() || "";
    const passwordVal = passwordInput?.value || "";

    if (!loginVal || !passwordVal) {
      showError("Phone/email and password are required.");
      (!loginVal ? loginInput : passwordInput)?.focus();
      return;
    }

    submitButton.disabled = true;
    if (status) {
      status.textContent = "Logging in...";
      status.hidden = false;
    }

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
      });
      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        if (payload.requires_otp) {
          window.location.href = getBasePath() + "register?verify=1";
          return;
        }
        throw new Error(payload.message || "Unable to login.");
      }

      if (rememberCheckbox?.checked) {
        localStorage.setItem("zipoo.rememberedLogin", loginVal);
      } else {
        localStorage.removeItem("zipoo.rememberedLogin");
      }

      localStorage.setItem("zipoo.isLoggedIn", "true");
      if (payload.user) {
        localStorage.setItem("zipoo.user", JSON.stringify(payload.user));
      }
      if (Array.isArray(payload.businesses)) {
        localStorage.setItem("zipoo.businesses", JSON.stringify(payload.businesses));
      }
      if (payload.user?.business_id) {
        localStorage.setItem("zipoo.currentBusinessId", String(payload.user.business_id));
      }
      window.location.href = `${getBasePath()}dashboard`;
    } catch (submitError) {
      submitButton.disabled = false;
      showError(submitError.message || "Unable to login.");
    }
  });

  form.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", clearMessages);
  });
};

const setupForgotPasswordFlow = () => {
  const form = document.querySelector("[data-forgot-flow]");
  if (!form) return;

  const step1 = form.querySelector('[data-forgot-step="1"]');
  const step2 = form.querySelector('[data-forgot-step="2"]');
  const loginInput = form.querySelector("[data-forgot-login-input]");
  const requestBtn = form.querySelector("[data-forgot-request-btn]");
  const err1 = form.querySelector("[data-forgot-error]");
  const stat1 = form.querySelector("[data-forgot-status]");
  const err2 = form.querySelector("[data-forgot-step2-error]");
  const stat2 = form.querySelector("[data-forgot-step2-status]");
  const otpInput = form.querySelector("[data-forgot-otp-input]");
  const pwdInput = form.querySelector("[data-forgot-pwd-input]");
  const confirmInput = form.querySelector("[data-forgot-confirm-input]");
  const submitBtn = step2?.querySelector('button[type="submit"]');

  const showStep1Err = (msg) => {
    if (err1) { err1.textContent = msg; err1.hidden = false; }
    if (stat1) stat1.hidden = true;
  };
  const showStep2Err = (msg) => {
    if (err2) { err2.textContent = msg; err2.hidden = false; }
    if (stat2) stat2.hidden = true;
  };
  const clearMessages = () => {
    if (err1) err1.hidden = true;
    if (stat1) stat1.hidden = true;
    if (err2) err2.hidden = true;
    if (stat2) stat2.hidden = true;
  };

  form.querySelectorAll("input").forEach((inp) => {
    inp.addEventListener("input", clearMessages);
  });

  loginInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      requestBtn?.click();
    }
  });

  requestBtn?.addEventListener("click", async () => {
    clearMessages();
    const login = loginInput?.value.trim() || "";
    if (!login) {
      showStep1Err("Please enter your phone number or email.");
      loginInput?.focus();
      return;
    }

    const originalBtnText = requestBtn.textContent;
    requestBtn.disabled = true;
    requestBtn.textContent = "Sending...";
    if (stat1) {
      stat1.textContent = "Sending verification code...";
      stat1.hidden = false;
    }

    try {
      const body = new FormData();
      body.set("action", "request");
      body.set("login", login);

      const res = await fetch(`${getBasePath()}api/password-reset.php`, {
        method: "POST",
        body,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Unable to send verification code.");
      }

      if (stat1) {
        stat1.textContent = data.message || "Verification code sent.";
        stat1.hidden = false;
      }

      if (data.dev_otp && otpInput) {
        otpInput.value = data.dev_otp;
      }

      if (step1 && step2) {
        step1.hidden = true;
        step2.hidden = false;
        if (stat2) {
          stat2.textContent = data.message || "Verification code sent.";
          stat2.hidden = false;
        }
        otpInput?.focus();
      }
    } catch (err) {
      showStep1Err(err.message || "Unable to send verification code.");
    } finally {
      requestBtn.disabled = false;
      requestBtn.textContent = originalBtnText;
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearMessages();

    if (step1 && !step1.hidden) {
      requestBtn?.click();
      return;
    }

    const login = loginInput?.value.trim() || "";
    const otp = otpInput?.value.trim() || "";
    const pwd = pwdInput?.value || "";
    const confirm = confirmInput?.value || "";

    if (!otp || otp.length !== 6) {
      showStep2Err("Please enter the 6-digit verification code.");
      otpInput?.focus();
      return;
    }
    if (!pwd || pwd.length < 8) {
      showStep2Err("Password must be at least 8 characters.");
      pwdInput?.focus();
      return;
    }
    if (pwd !== confirm) {
      showStep2Err("Passwords must match.");
      confirmInput?.focus();
      return;
    }
    if (!/^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(pwd)) {
      showStep2Err("Password must include uppercase letter, number, and symbol.");
      pwdInput?.focus();
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    if (stat2) {
      stat2.textContent = "Updating password...";
      stat2.hidden = false;
    }

    try {
      const body = new FormData();
      body.set("action", "reset");
      body.set("login", login);
      body.set("otp", otp);
      body.set("password", pwd);
      body.set("confirm_password", confirm);

      const res = await fetch(`${getBasePath()}api/password-reset.php`, {
        method: "POST",
        body,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Unable to reset password.");
      }

      if (stat2) {
        stat2.textContent = data.message || "Password updated. Redirecting to login...";
        stat2.hidden = false;
      }
      setTimeout(() => {
        window.location.href = `${getBasePath()}login`;
      }, 1500);
    } catch (err) {
      if (submitBtn) submitBtn.disabled = false;
      showStep2Err(err.message || "Unable to reset password.");
    }
  });
};

const setupResetPasswordFlow = () => {
  const form = document.querySelector("[data-reset-flow]");
  if (!form) return;

  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get("token") || "";
  const tokenInput = form.querySelector("[data-reset-token-input]");
  const credsGroup = form.querySelector("[data-reset-credentials-group]");
  const error = form.querySelector("[data-reset-error]");
  const status = form.querySelector("[data-reset-status]");
  const submitBtn = form.querySelector('button[type="submit"]');

  if (tokenInput && token) {
    tokenInput.value = token;
  } else if (credsGroup) {
    credsGroup.hidden = false;
  }

  const showError = (msg) => {
    if (error) { error.textContent = msg; error.hidden = false; }
    if (status) status.hidden = true;
  };
  const clearMessages = () => {
    if (error) error.hidden = true;
    if (status) status.hidden = true;
  };

  form.querySelectorAll("input").forEach((inp) => {
    inp.addEventListener("input", clearMessages);
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearMessages();

    const pwd = form.querySelector('input[name="password"]')?.value || "";
    const confirm = form.querySelector('input[name="confirm_password"]')?.value || "";

    if (!pwd || pwd.length < 8) {
      showError("Password must be at least 8 characters.");
      return;
    }
    if (pwd !== confirm) {
      showError("Passwords must match.");
      return;
    }
    if (!/^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(pwd)) {
      showError("Password must include uppercase letter, number, and symbol.");
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    if (status) {
      status.textContent = "Updating password...";
      status.hidden = false;
    }

    try {
      const body = new FormData(form);
      body.set("action", "reset");

      const res = await fetch(`${getBasePath()}api/password-reset.php`, {
        method: "POST",
        body,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Unable to reset password.");
      }

      if (status) {
        status.textContent = data.message || "Password updated. Redirecting to login...";
        status.hidden = false;
      }
      setTimeout(() => {
        window.location.href = `${getBasePath()}login`;
      }, 1500);
    } catch (err) {
      if (submitBtn) submitBtn.disabled = false;
      showError(err.message || "Unable to reset password.");
    }
  });
};

const setupRegisterFlow = () => {
  const form = document.querySelector("[data-register-flow]");
  if (!form) {
    return;
  }

  const fields = [...form.querySelectorAll("[data-flow-field]")];
  const dots = [...form.querySelectorAll(".flow-dot")];
  const counter = form.querySelector("[data-flow-count]");
  const sectionLabel = form.querySelector(".eyebrow[data-i18n]");
  const helper = form.querySelector(".flow-helper[data-i18n]");
  const nextButton = form.querySelector("[data-flow-next]");
  const backButton = form.querySelector("[data-flow-back]");
  const error = form.querySelector("[data-flow-error]");
  const status = form.querySelector("[data-flow-status]");
  const success = form.querySelector("[data-register-success]");
  const otpPanel = form.querySelector("[data-otp-panel]");
  const otpInput = form.querySelector("[data-otp-input]");
  const otpVerify = form.querySelector("[data-otp-verify]");
  const actions = form.querySelector(".flow-actions");
  let index = 0;

  const moduleStep = form.querySelector("[data-module-step]");
  const other = moduleStep?.querySelector('[value="other"]');
  const suggestion = form.elements.module_other;
  const syncOther = () => {
    if (!other) return;
    moduleStep.querySelector("[data-other-field]").hidden = !other.checked;
    suggestion.disabled = !other.checked;
    suggestion.required = other.checked;
  };
  other?.addEventListener("change", syncOther);
  const restoreDraft = () => {
    const draft = readRegisterDraft();
    form.querySelectorAll("input[name], select[name]").forEach((field) => {
      if (field.name === "modules[]") {
        field.checked = Array.isArray(draft.modules) && draft.modules.includes(field.value);
        return;
      }
      if (!["password", "confirm_password", "otp"].includes(field.name) && Object.prototype.hasOwnProperty.call(draft, field.name)) {
        field.value = draft[field.name];
        field.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  };

  const showStep = (nextIndex) => {
    fields.forEach((field, fieldIndex) => {
      const isActive = fieldIndex === nextIndex;
      field.hidden = !isActive;
      field.classList.toggle("active", isActive);
    });

    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle("active", dotIndex <= Math.min(nextIndex, dots.length - 1));
    });

    if (counter) {
      counter.textContent = `${Math.min(nextIndex + 1, fields.length)} / ${fields.length}`;
    }

    const section = fields[nextIndex]?.dataset.flowSection || "personal";
    if (sectionLabel) {
      sectionLabel.dataset.i18n = section === "business"
        ? "register.stepBusiness"
        : section === "security"
          ? "register.stepSecurity"
          : "register.stepPersonal";
    }
    if (helper) {
      helper.dataset.i18n = section === "business"
        ? "register.businessHint"
        : section === "security"
          ? (fields[nextIndex].querySelector('[name="password"]') ? "validation.password" : "register.securityHint")
          : "register.personalHint";
    }

    if (backButton) {
      backButton.hidden = nextIndex === 0;
    }

    actions?.classList.toggle("first-step", nextIndex === 0);
    nextButton.querySelector("[data-i18n]")?.setAttribute(
      "data-i18n",
      nextIndex === fields.length - 1 ? "common.register" : "common.next"
    );
    if (error) {
      error.hidden = true;
    }
    if (status) {
      status.hidden = true;
      status.classList.remove("error");
    }

    fields[nextIndex]?.querySelector("input, [data-search-select-trigger]")?.focus();
  };

  const activeInputIsValid = () => {
    if (fields[index] === moduleStep) {
      const sw = getSavedLanguage() === "sw";
      if (!moduleStep.querySelector("input:checked")) {
        showFlowError(sw ? "Chagua angalau moduli moja." : "Select at least one module.");
        return false;
      }
      if (other.checked && !suggestion.value.trim()) {
        suggestion.focus();
        showFlowError(sw ? "Andika jina la moduli." : "Enter the module you need.");
        return false;
      }
      return true;
    }
    const input = fields[index]?.querySelector("[data-search-select-value], input, select");
    const value = input?.autocomplete === "new-password" ? input.value : input?.value.trim() || "";
    let errorKey = "";

    if (!input) {
      return true;
    }

    if (input.name === "password") {
      const message = registrationPasswordError(value);
      if (message) {
        input.focus();
        showFlowError(message);
        return false;
      }
    } else if (input.required && !value) {
      errorKey = "validation.required";
    } else if (input.dataset.validate === "phone" && !/^0\d{1,9}$/.test(value)) {
      errorKey = "validation.phone";
    } else if (input.dataset.validate === "email" && value && !isValidEmail(value)) {
      errorKey = "validation.email";
    } else if (input.dataset.validate === "confirm-password") {
      const password = form.querySelector('input[name="password"]')?.value || "";
      if (value !== password) {
        input.focus();
        showFlowError(getSavedLanguage() === "sw" ? "Manenosiri lazima yafanane." : "Passwords must match.");
        return false;
      }
    }

    if (!errorKey) {
      return true;
    }

    input.focus();
    if (error) {
      error.dataset.i18n = errorKey;
      error.textContent = TRANSLATION_CACHE[getSavedLanguage()]?.[errorKey] || {
        "validation.required": "This field is required.",
        "validation.phone": "Enter 2 to 10 digits starting with 0.",
        "validation.email": "Enter a valid email address.",
      }[errorKey];
      error.hidden = false;
      setLanguage(getSavedLanguage());
    }
    return false;
  };

  const showFlowError = async (message) => {
    if (error) {
      error.removeAttribute("data-i18n");
      error.textContent = message;
      error.hidden = false;
    }
  };

  const clearFlowMessage = () => {
    if (error) {
      error.hidden = true;
    }
    if (status) {
      status.hidden = true;
      status.classList.remove("error");
    }
  };

  form.querySelectorAll("[data-availability-check]").forEach((input) => {
    let debounceTimer;

    input.addEventListener("input", () => {
      window.clearTimeout(debounceTimer);
      const value = input.value.trim();
      const field = input.closest("[data-flow-field]");
      const isActiveField = fields[index] === field;

      availabilityChecks.delete(input);
      setAvailabilitySpinner(input, false);

      if (isActiveField) {
        clearFlowMessage();
      }

      if (!value) {
        return;
      }

      if (input.dataset.validate === "phone" && !/^0\d{1,9}$/.test(value)) {
        return;
      }

      if (input.dataset.validate === "email" && !isValidEmail(value)) {
        return;
      }

      debounceTimer = window.setTimeout(async () => {
        const availabilityError = await checkRegistrationAvailability(input);

        if (fields[index] !== field) {
          return;
        }

        if (availabilityError) {
          await showFlowError(availabilityError);
        } else {
          clearFlowMessage();
        }
      }, 450);
    });
  });

  const resend = form.querySelector("[data-otp-resend]");
  let resendTimer;
  const startResendCountdown = (seconds) => {
    if (!resend || !seconds) return;
    window.clearInterval(resendTimer);
    resend.removeAttribute("data-i18n");
    const until = Date.now() + seconds * 1000;
    const update = () => {
      const remaining = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      const label = getSavedLanguage() === "sw" ? "Tuma msimbo tena" : "Resend code";
      resend.disabled = remaining > 0;
      resend.textContent = remaining ? label + " (" + remaining + "s)" : label;
      if (!remaining) {
        window.clearInterval(resendTimer);
        resend.dataset.i18n = "register.resendOtp";
      }
    };
    resendTimer = window.setInterval(update, 1000);
    update();
  };

  const showOtp = (message) => {
    clearFlowMessage();
    form.querySelector(".flow-progress")?.setAttribute("hidden", "");
    [counter, sectionLabel, helper].forEach(element => element?.setAttribute("hidden", ""));
    clearCookie(REGISTER_DRAFT_COOKIE);
    fields.forEach((field) => {
      field.hidden = true;
    });
    actions?.setAttribute("hidden", "");
    if (status) {
      status.hidden = false;
      status.classList.remove("error");
      status.textContent = message;
    }
    if (otpPanel) {
      otpPanel.hidden = false;
      otpInput?.focus();
    }
  };

  resend?.addEventListener("click", async () => {
    if (otpVerify.disabled) return;
    resend.disabled = otpVerify.disabled = true;
    clearFlowMessage();
    status.hidden = false;
    status.textContent = "Requesting a new code...";
    let retryAfter = 0;
    try {
      const response = await fetch(form.action, { method: "POST", body: new URLSearchParams({ action: "resend" }) });
      const payload = await response.json();
      status.textContent = payload.message;
      status.classList.toggle("error", !payload.delivery?.email && !payload.delivery?.sms);
      retryAfter = payload.retry_after;
      if (payload.ok) otpInput.value = "";
    } catch {
      status.classList.add("error");
      status.textContent = "Unable to request a code. Check your connection and try again.";
    } finally {
      resend.disabled = otpVerify.disabled = false;
      startResendCountdown(retryAfter);
      otpInput.focus();
    }
  });

  const showRegistrationSuccess = () => {
    window.clearInterval(resendTimer);
    fields.forEach((field) => {
      field.hidden = true;
    });
    form.querySelector(".flow-progress")?.setAttribute("hidden", "");
    counter?.setAttribute("hidden", "");
    sectionLabel?.setAttribute("hidden", "");
    helper?.setAttribute("hidden", "");
    actions?.setAttribute("hidden", "");
    otpPanel?.setAttribute("hidden", "");
    if (status) {
      status.hidden = true;
    }
    if (success) {
      success.hidden = false;
    }
    const countdown = success?.querySelector("[data-success-countdown]");
    let seconds = 5;
    if (countdown) {
      countdown.textContent = String(seconds);
    }
    const redirectTimer = window.setInterval(() => {
      seconds -= 1;
      if (countdown) {
        countdown.textContent = String(Math.max(seconds, 0));
      }
      if (seconds <= 0) {
        window.clearInterval(redirectTimer);
        window.location.href = `${getBasePath()}dashboard`;
      }
    }, 1000);
  };

  backButton?.addEventListener("click", () => {
    writeRegisterDraft(form);
    if (index > 0) {
      index -= 1;
      showStep(index);
      setLanguage(getSavedLanguage());
    }
  });

  nextButton?.addEventListener("click", async () => {
    if (!activeInputIsValid()) {
      return;
    }

    const activeInput = fields[index]?.querySelector("[data-search-select-value], input, select");
    nextButton.disabled = true;
    const checkedValue = activeInput.value;
    const availabilityError = await checkRegistrationAvailability(activeInput);
    nextButton.disabled = false;
    if (activeInput.value !== checkedValue || !fields[index].contains(activeInput)) return;
    if (availabilityError) {
      activeInput?.focus();
      await showFlowError(availabilityError);
      return;
    }

    writeRegisterDraft(form);

    if (index < fields.length - 1) {
      index += 1;
      showStep(index);
      await setLanguage(getSavedLanguage());
      return;
    }

    nextButton.disabled = true;
    backButton.disabled = true;
    clearFlowMessage();
    if (status) {
      status.hidden = false;
      status.classList.remove("error");
      status.textContent = "Creating account...";
    }

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
      });
      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        const name = { password: "password", password_match: "confirm_password", existing: "phone", phone: "phone", email: "email", location: "region" }[payload.code];
        const target = fields.findIndex(field => field.querySelector("input[name]")?.name === name);
        if (target >= 0) {
          index = target;
          showStep(index);
        }
        throw new Error(payload.message || "Unable to create the account.");
      }

      showOtp(payload.message);
      status.classList.toggle("error", !payload.delivery?.email && !payload.delivery?.sms);
      startResendCountdown(payload.retry_after);
    } catch (submitError) {
      backButton.disabled = false;
      nextButton.disabled = false;
      if (status) {
        status.hidden = false;
        status.classList.add("error");
        status.textContent = submitError instanceof SyntaxError || submitError instanceof TypeError ? "Unable to confirm registration. Check your connection and try again." : submitError.message;
      }
    }

    await setLanguage(getSavedLanguage());
  });

  otpVerify?.addEventListener("click", async () => {
    clearFlowMessage();
    const otp = otpInput?.value.trim() || "";
    if (!/^\d{6}$/.test(otp)) {
      if (error) {
        error.removeAttribute("data-i18n");
        error.textContent = "Enter the 6 digit OTP.";
        error.hidden = false;
      }
      otpInput?.focus();
      return;
    }

    otpVerify.disabled = true;
    if (status) {
      status.hidden = false;
      status.classList.remove("error");
      status.textContent = "Verifying OTP...";
    }

    try {
      const body = new FormData();
      body.set("otp", otp);
      const response = await fetch(`${getBasePath()}api/verify-registration-otp.php`, {
        method: "POST",
        body,
      });
      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        throw new Error(payload.message || "Unable to verify OTP.");
      }

      localStorage.setItem("zipoo.isLoggedIn", "true");
      if (payload.user) {
        localStorage.setItem("zipoo.user", JSON.stringify(payload.user));
      }
      if (Array.isArray(payload.businesses)) {
        localStorage.setItem("zipoo.businesses", JSON.stringify(payload.businesses));
      }
      if (payload.user?.business_id) {
        localStorage.setItem("zipoo.currentBusinessId", String(payload.user.business_id));
      }
      showRegistrationSuccess();
    } catch (verifyError) {
      otpVerify.disabled = false;
      if (status) {
        status.hidden = false;
        status.classList.add("error");
        status.textContent = verifyError instanceof SyntaxError || verifyError instanceof TypeError ? "Unable to verify the code. Check your connection and try again." : verifyError.message;
      }
    }
  });

  form.querySelectorAll("input[name], select[name]").forEach((field) => {
    field.addEventListener("input", () => {
      clearFlowMessage();
      if (field.name === "password" && field.value) {
        const message = registrationPasswordError(field.value);
        if (message) showFlowError(message);
      }
      if (field.name !== "otp") {
        writeRegisterDraft(form);
      }
    });
    field.addEventListener("change", () => {
      if (field.name !== "password") clearFlowMessage();
      if (field.name !== "otp") {
        writeRegisterDraft(form);
      }
    });

  });

  form.querySelectorAll("[data-search-select-trigger]").forEach((trigger) => {
    trigger.addEventListener("focus", clearFlowMessage);
  });

  form.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.isComposing || !event.target.matches("input[name]")) return;
    event.preventDefault();
    if (event.target === otpInput) otpVerify?.click();
    else if (fields[index].contains(event.target)) nextButton?.click();
  });

  if (new URLSearchParams(window.location.search).get("verify") === "1") {
    showOtp("Enter your verification code or request a new one.");
    return;
  }
  restoreDraft();
  syncOther();
  showStep(index);
};

const setupCustomersPage = () => {
  const page = document.querySelector("[data-customers-page]");
  if (!page) {
    return;
  }

  const customersList = document.querySelector("[data-customers-list]");
  const customersEmpty = document.querySelector("[data-customers-empty]");
  const searchInput = document.querySelector("[data-customers-search]");
  const openCreateButtons = document.querySelectorAll("[data-open-create-customer]");

  // Create Modal elements
  const createModal = document.querySelector("[data-customer-create-modal]");
  const createCloseBtn = document.querySelector("[data-customer-create-close]");
  const createForm = document.querySelector("[data-customer-create-form]");
  const createError = document.querySelector("[data-customer-create-error]");
  const createSubmit = document.querySelector("[data-customer-create-submit]");

  // Detail Modal elements
  const detailModal = document.querySelector("[data-customer-detail-modal]");
  const detailCloseBtn = document.querySelector("[data-customer-detail-close]");
  const detailAvatar = document.querySelector("[data-detail-avatar]");
  const detailFullName = document.querySelector("[data-detail-full-name]");
  const detailPhoneEmail = document.querySelector("[data-detail-phone-email]");
  const detailTotalSales = document.querySelector("[data-detail-total-sales]");
  const detailSalesCount = document.querySelector("[data-detail-sales-count]");
  const detailPhone = document.querySelector("[data-detail-phone]");
  const detailEmail = document.querySelector("[data-detail-email]");
  const detailAddress = document.querySelector("[data-detail-address]");
  const detailNotes = document.querySelector("[data-detail-notes]");
  const detailCreatedAt = document.querySelector("[data-detail-created-at]");
  const detailEditBtn = document.querySelector("[data-detail-edit-btn]");
  const detailDeleteBtn = document.querySelector("[data-detail-delete-btn]");

  // Edit Modal elements
  const editModal = document.querySelector("[data-customer-edit-modal]");
  const editCloseBtn = document.querySelector("[data-customer-edit-close]");
  const editForm = document.querySelector("[data-customer-edit-form]");
  const editError = document.querySelector("[data-customer-edit-error]");
  const editSubmit = document.querySelector("[data-customer-edit-submit]");
  const editId = document.querySelector("[data-edit-customer-id]");
  const editFullName = document.querySelector("[data-edit-full-name]");
  const editPhone = document.querySelector("[data-edit-phone]");
  const editEmail = document.querySelector("[data-edit-email]");
  const editAddress = document.querySelector("[data-edit-address]");
  const editTin = document.querySelector("[data-edit-tin]");
  const editVrn = document.querySelector("[data-edit-vrn]");
  const editNotes = document.querySelector("[data-edit-notes]");

  let currentCustomer = null;
  let cachedCustomers = [];

  const formatTzs = (amount) => {
    const val = Number(amount) || 0;
    return "TZS " + val.toLocaleString("en-US", { maximumFractionDigits: 0 });
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr.replace(" ", "T"));
      return isNaN(d.getTime()) ? dateStr : ZipooDates.day(d);
    } catch {
      return dateStr;
    }
  };

  const renderCustomerRows = (customers) => {
    if (!customers || !customers.length) {
      if (customersList) customersList.replaceChildren();
      if (customersEmpty) customersEmpty.hidden = false;
      return;
    }

    if (customersEmpty) customersEmpty.hidden = true;

    // A phonebook: names in order under their first letter, each with its number and a call button.
    const sorted = [...customers].sort((x, y) => String(x.full_name).trim().localeCompare(String(y.full_name).trim(), undefined, { sensitivity: "base" }));
    const entries = [];
    let letter = "";
    sorted.forEach((customer) => {
      const fullName = String(customer.full_name || "").trim();
      const initial = fullName.charAt(0).toLocaleUpperCase();
      const heading = /\p{L}/u.test(initial) ? initial : "#";
      if (heading !== letter) {
        letter = heading;
        const title = document.createElement("h3");
        title.className = "phonebook-letter";
        title.textContent = letter;
        entries.push(title);
      }

      const entry = document.createElement("div");
      entry.className = "phonebook-entry";

      const row = document.createElement("button");
      row.type = "button";
      row.className = "customer-row";
      row.dataset.customerId = String(customer.id);
      const avatar = document.createElement("span");
      avatar.className = "phonebook-avatar";
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = initial || "#";
      const text = document.createElement("span");
      text.className = "phonebook-text";
      const name = document.createElement("span");
      name.className = "customer-row-name";
      name.textContent = fullName;
      const phone = document.createElement("span");
      phone.className = "phonebook-phone";
      phone.textContent = customer.phone || "No phone number";
      text.append(name, phone);
      row.append(avatar, text);
      row.addEventListener("click", () => openCustomerDetail(customer));
      entry.append(row);

      const number = String(customer.phone || "").replace(/[^\d+]/g, "");
      if (number) {
        const call = document.createElement("a");
        call.className = "phonebook-call";
        call.href = `tel:${number}`;
        call.setAttribute("aria-label", `Call ${fullName}`);
        call.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';
        entry.append(call);
      }
      entries.push(entry);
    });
    customersList?.replaceChildren(...entries);
  };

  const loadCustomers = async (searchQuery = "") => {
    try {
      const url = `${getBasePath()}api/customers.php` + (searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : "");
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to load customers.");
      }
      cachedCustomers = Array.isArray(data.customers) ? data.customers : [];
      renderCustomerRows(cachedCustomers);
    } catch (err) {
      if (customersList) customersList.replaceChildren();
      if (customersEmpty) {
        customersEmpty.hidden = false;
        const msg = customersEmpty.querySelector("p");
        if (msg) msg.textContent = err.message || "Unable to load customers.";
      }
    }
  };

  const openCustomerDetail = (customer) => {
    currentCustomer = customer;
    if (detailAvatar) {
      detailAvatar.textContent = (customer.full_name ? customer.full_name.trim().charAt(0).toUpperCase() : "C");
    }
    if (detailFullName) detailFullName.textContent = customer.full_name || "-";
    if (detailPhoneEmail) {
      detailPhoneEmail.textContent = [customer.phone, customer.email].filter(Boolean).join(" • ") || "No contact info";
    }
    if (detailTotalSales) detailTotalSales.textContent = formatTzs(customer.total_sales);
    if (detailSalesCount) detailSalesCount.textContent = String(customer.sales_count || 0);
    if (detailPhone) detailPhone.textContent = customer.phone || "-";
    if (detailEmail) detailEmail.textContent = customer.email || "-";
    if (detailAddress) detailAddress.textContent = customer.address || "-";
    if (detailNotes) detailNotes.textContent = customer.notes || "-";
    if (detailCreatedAt) detailCreatedAt.textContent = formatDate(customer.created_at);
    const summary = document.querySelector("[data-customer-summary]");
    if (summary) window.zipooCustomerProfile?.(summary, { id: customer.id }, { topup: true });

    if (detailModal) detailModal.hidden = false;
  };

  const closeDetail = () => {
    if (detailModal) detailModal.hidden = true;
    currentCustomer = null;
  };

  const openCreateModal = () => {
    if (createError) createError.hidden = true;
    createForm?.reset();
    if (createModal) createModal.hidden = false;
    createForm?.querySelector('input[name="full_name"]')?.focus();
  };

  const closeCreateModal = () => {
    if (createModal) createModal.hidden = true;
    if (createError) createError.hidden = true;
  };

  const openEditModal = (customer = currentCustomer) => {
    if (!customer) return;
    currentCustomer = customer;
    if (editError) editError.hidden = true;
    if (editId) editId.value = String(customer.id);
    if (editFullName) editFullName.value = customer.full_name || "";
    if (editPhone) editPhone.value = customer.phone || "";
    if (editEmail) editEmail.value = customer.email || "";
    if (editAddress) editAddress.value = customer.address || "";
    if (editTin) editTin.value = customer.tin || "";
    if (editVrn) editVrn.value = customer.vrn || "";
    if (editNotes) editNotes.value = customer.notes || "";
    if (editModal) editModal.hidden = false;
    editFullName?.focus();
  };

  const closeEditModal = () => {
    if (editModal) editModal.hidden = true;
    if (editError) editError.hidden = true;
  };

  // Event handlers
  openCreateButtons.forEach((btn) => btn.addEventListener("click", openCreateModal));
  createCloseBtn?.addEventListener("click", closeCreateModal);
  detailCloseBtn?.addEventListener("click", closeDetail);
  editCloseBtn?.addEventListener("click", closeEditModal);

  detailEditBtn?.addEventListener("click", () => {
    const cust = currentCustomer;
    if (detailModal) detailModal.hidden = true;
    openEditModal(cust);
  });

  detailDeleteBtn?.addEventListener("click", async () => {
    if (!currentCustomer) return;
    const customerToDelete = currentCustomer;
    const confirmDelete = await showConfirmModal({
      title: "Delete Customer",
      message: `Are you sure you want to delete customer "${customerToDelete.full_name}"?`,
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
      danger: true,
    });
    if (!confirmDelete) return;

    detailDeleteBtn.disabled = true;
    try {
      const formData = new FormData();
      formData.set("action", "delete");
      formData.set("customer_id", String(customerToDelete.id));

      const res = await fetch(`${getBasePath()}api/customers.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to delete customer.");
      }

      closeDetail();
      await loadCustomers(searchInput?.value || "");
      await showAppModal("Customer Deleted", `Customer "${customerToDelete.full_name}" has been removed.`);
    } catch (err) {
      await showAppModal("Error", err.message || "Could not delete customer.");
    } finally {
      detailDeleteBtn.disabled = false;
    }
  });

  createForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (createError) createError.hidden = true;
    if (createSubmit) createSubmit.disabled = true;

    try {
      const formData = new FormData(createForm);
      formData.set("action", "create");

      const res = await fetch(`${getBasePath()}api/customers.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to add customer.");
      }

      closeCreateModal();
      createForm.reset();
      await loadCustomers();
      if (data.customer) {
        openCustomerDetail(data.customer);
      }
      await showAppModal("Customer Added", `${data.customer?.full_name || "Customer"} has been added successfully.`);
    } catch (err) {
      if (createError) {
        createError.textContent = err.message || "Failed to save customer.";
        createError.hidden = false;
      }
    } finally {
      if (createSubmit) createSubmit.disabled = false;
    }
  });

  editForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (editError) editError.hidden = true;
    if (editSubmit) editSubmit.disabled = true;

    try {
      const formData = new FormData(editForm);
      formData.set("action", "update");

      const res = await fetch(`${getBasePath()}api/customers.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to update customer.");
      }

      closeEditModal();
      await loadCustomers(searchInput?.value || "");
      if (data.customer) {
        openCustomerDetail(data.customer);
      }
      await showAppModal("Customer Updated", "Customer details updated successfully.");
    } catch (err) {
      if (editError) {
        editError.textContent = err.message || "Failed to update customer.";
        editError.hidden = false;
      }
    } finally {
      if (editSubmit) editSubmit.disabled = false;
    }
  });

  let searchTimeout;
  searchInput?.addEventListener("input", (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      loadCustomers(e.target.value.trim());
    }, 250);
  });

  // Initial load
  loadCustomers();
};

const setupSuppliersPage = () => {
  const page = document.querySelector("[data-suppliers-page]");
  if (!page) {
    return;
  }

  const suppliersList = document.querySelector("[data-suppliers-list]");
  const suppliersEmpty = document.querySelector("[data-suppliers-empty]");
  const searchInput = document.querySelector("[data-suppliers-search]");
  const openCreateButtons = document.querySelectorAll("[data-open-create-supplier]");

  // Create Modal elements
  const createModal = document.querySelector("[data-supplier-create-modal]");
  const createCloseBtn = document.querySelector("[data-supplier-create-close]");
  const createForm = document.querySelector("[data-supplier-create-form]");
  const createError = document.querySelector("[data-supplier-create-error]");
  const createSubmit = document.querySelector("[data-supplier-create-submit]");

  // Detail Modal elements
  const detailModal = document.querySelector("[data-supplier-detail-modal]");
  const detailCloseBtn = document.querySelector("[data-supplier-detail-close]");
  const detailAvatar = document.querySelector("[data-supplier-detail-avatar]");
  const detailName = document.querySelector("[data-supplier-detail-name]");
  const detailContact = document.querySelector("[data-supplier-detail-contact]");
  const detailTotalPurchases = document.querySelector("[data-supplier-detail-total-purchases]");
  const detailPurchasesCount = document.querySelector("[data-supplier-detail-purchases-count]");
  const detailPhone = document.querySelector("[data-supplier-detail-phone]");
  const detailEmail = document.querySelector("[data-supplier-detail-email]");
  const detailAddress = document.querySelector("[data-supplier-detail-address]");
  const detailNotes = document.querySelector("[data-supplier-detail-notes]");
  const detailCreatedAt = document.querySelector("[data-supplier-detail-created-at]");
  const detailEditBtn = document.querySelector("[data-supplier-detail-edit-btn]");
  const detailDeleteBtn = document.querySelector("[data-supplier-detail-delete-btn]");

  // Edit Modal elements
  const editModal = document.querySelector("[data-supplier-edit-modal]");
  const editCloseBtn = document.querySelector("[data-supplier-edit-close]");
  const editForm = document.querySelector("[data-supplier-edit-form]");
  const editError = document.querySelector("[data-supplier-edit-error]");
  const editSubmit = document.querySelector("[data-supplier-edit-submit]");
  const editId = document.querySelector("[data-edit-supplier-id]");
  const editSupplierName = document.querySelector("[data-edit-supplier-name]");
  const editPhone = document.querySelector("[data-edit-supplier-phone]");
  const editEmail = document.querySelector("[data-edit-supplier-email]");
  const editAddress = document.querySelector("[data-edit-supplier-address]");
  const editTin = document.querySelector("[data-edit-supplier-tin]");
  const editVrn = document.querySelector("[data-edit-supplier-vrn]");
  const editNotes = document.querySelector("[data-edit-supplier-notes]");

  let currentSupplier = null;
  let cachedSuppliers = [];

  const formatTzs = (amount) => {
    const val = Number(amount) || 0;
    return "TZS " + val.toLocaleString("en-US", { maximumFractionDigits: 0 });
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr.replace(" ", "T"));
      return isNaN(d.getTime()) ? dateStr : ZipooDates.day(d);
    } catch {
      return dateStr;
    }
  };

  const renderSupplierRows = (suppliers) => {
    if (!suppliers || !suppliers.length) {
      if (suppliersList) suppliersList.replaceChildren();
      if (suppliersEmpty) suppliersEmpty.hidden = false;
      return;
    }

    if (suppliersEmpty) suppliersEmpty.hidden = true;

    suppliersList?.replaceChildren(...suppliers.map((supplier) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "settings-list-row customer-row";
      row.dataset.supplierId = String(supplier.id);

      const name = document.createElement("span");
      name.className = "customer-row-name";
      name.textContent = supplier.supplier_name || supplier.full_name;

      const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      chevron.setAttribute("viewBox", "0 0 512 512");
      chevron.setAttribute("aria-hidden", "true");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "M184 112l144 144-144 144");
      chevron.append(path);

      row.append(name, chevron);
      row.addEventListener("click", () => openSupplierDetail(supplier));
      return row;
    }));
  };

  const loadSuppliers = async (searchQuery = "") => {
    try {
      const url = `${getBasePath()}api/suppliers.php` + (searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : "");
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to load suppliers.");
      }
      cachedSuppliers = Array.isArray(data.suppliers) ? data.suppliers : [];
      renderSupplierRows(cachedSuppliers);
    } catch (err) {
      if (suppliersList) suppliersList.replaceChildren();
      if (suppliersEmpty) {
        suppliersEmpty.hidden = false;
        const msg = suppliersEmpty.querySelector("p");
        if (msg) msg.textContent = err.message || "Unable to load suppliers.";
      }
    }
  };

  const openSupplierDetail = (supplier) => {
    currentSupplier = supplier;
    const name = supplier.supplier_name || supplier.full_name || "-";
    if (detailAvatar) {
      detailAvatar.textContent = (name ? name.trim().charAt(0).toUpperCase() : "S");
    }
    if (detailName) detailName.textContent = name;
    if (detailContact) {
      detailContact.textContent = [supplier.phone, supplier.email].filter(Boolean).join(" • ") || "No contact info";
    }
    if (detailTotalPurchases) detailTotalPurchases.textContent = formatTzs(supplier.total_purchases);
    if (detailPurchasesCount) detailPurchasesCount.textContent = String(supplier.purchases_count || 0);
    if (detailPhone) detailPhone.textContent = supplier.phone || "-";
    if (detailEmail) detailEmail.textContent = supplier.email || "-";
    if (detailAddress) detailAddress.textContent = supplier.address || "-";
    if (detailNotes) detailNotes.textContent = supplier.notes || "-";
    if (detailCreatedAt) detailCreatedAt.textContent = formatDate(supplier.created_at);

    if (detailModal) detailModal.hidden = false;
  };

  const closeDetail = () => {
    if (detailModal) detailModal.hidden = true;
    currentSupplier = null;
  };

  const openCreateModal = () => {
    if (createError) createError.hidden = true;
    createForm?.reset();
    if (createModal) createModal.hidden = false;
    createForm?.querySelector('input[name="supplier_name"]')?.focus();
  };

  const closeCreateModal = () => {
    if (createModal) createModal.hidden = true;
    if (createError) createError.hidden = true;
  };

  const openEditModal = (supplier = currentSupplier) => {
    if (!supplier) return;
    currentSupplier = supplier;
    if (editError) editError.hidden = true;
    if (editId) editId.value = String(supplier.id);
    if (editSupplierName) editSupplierName.value = supplier.supplier_name || supplier.full_name || "";
    if (editPhone) editPhone.value = supplier.phone || "";
    if (editEmail) editEmail.value = supplier.email || "";
    if (editAddress) editAddress.value = supplier.address || "";
    if (editTin) editTin.value = supplier.tin || "";
    if (editVrn) editVrn.value = supplier.vrn || "";
    if (editNotes) editNotes.value = supplier.notes || "";
    if (editModal) editModal.hidden = false;
    editSupplierName?.focus();
  };

  const closeEditModal = () => {
    if (editModal) editModal.hidden = true;
    if (editError) editError.hidden = true;
  };

  // Event handlers
  openCreateButtons.forEach((btn) => btn.addEventListener("click", openCreateModal));
  createCloseBtn?.addEventListener("click", closeCreateModal);
  detailCloseBtn?.addEventListener("click", closeDetail);
  editCloseBtn?.addEventListener("click", closeEditModal);

  detailEditBtn?.addEventListener("click", () => {
    const supp = currentSupplier;
    if (detailModal) detailModal.hidden = true;
    openEditModal(supp);
  });

  detailDeleteBtn?.addEventListener("click", async () => {
    if (!currentSupplier) return;
    const supplierToDelete = currentSupplier;
    const displayName = supplierToDelete.supplier_name || supplierToDelete.full_name;
    const confirmDelete = await showConfirmModal({
      title: "Delete Supplier",
      message: `Are you sure you want to delete supplier "${displayName}"?`,
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
      danger: true,
    });
    if (!confirmDelete) return;

    detailDeleteBtn.disabled = true;
    try {
      const formData = new FormData();
      formData.set("action", "delete");
      formData.set("supplier_id", String(supplierToDelete.id));

      const res = await fetch(`${getBasePath()}api/suppliers.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to delete supplier.");
      }

      closeDetail();
      await loadSuppliers(searchInput?.value || "");
      await showAppModal("Supplier Deleted", `Supplier "${displayName}" has been removed.`);
    } catch (err) {
      await showAppModal("Error", err.message || "Could not delete supplier.");
    } finally {
      detailDeleteBtn.disabled = false;
    }
  });

  createForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (createError) createError.hidden = true;
    if (createSubmit) createSubmit.disabled = true;

    try {
      const formData = new FormData(createForm);
      formData.set("action", "create");

      const res = await fetch(`${getBasePath()}api/suppliers.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to add supplier.");
      }

      closeCreateModal();
      createForm.reset();
      await loadSuppliers();
      if (data.supplier) {
        openSupplierDetail(data.supplier);
      }
      const sName = data.supplier?.supplier_name || data.supplier?.full_name || "Supplier";
      await showAppModal("Supplier Added", `${sName} has been added successfully.`);
    } catch (err) {
      if (createError) {
        createError.textContent = err.message || "Failed to save supplier.";
        createError.hidden = false;
      }
    } finally {
      if (createSubmit) createSubmit.disabled = false;
    }
  });

  editForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (editError) editError.hidden = true;
    if (editSubmit) editSubmit.disabled = true;

    try {
      const formData = new FormData(editForm);
      formData.set("action", "update");

      const res = await fetch(`${getBasePath()}api/suppliers.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to update supplier.");
      }

      closeEditModal();
      await loadSuppliers(searchInput?.value || "");
      if (data.supplier) {
        openSupplierDetail(data.supplier);
      }
      await showAppModal("Supplier Updated", "Supplier details updated successfully.");
    } catch (err) {
      if (editError) {
        editError.textContent = err.message || "Failed to update supplier.";
        editError.hidden = false;
      }
    } finally {
      if (editSubmit) editSubmit.disabled = false;
    }
  });

  let searchTimeout;
  searchInput?.addEventListener("input", (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      loadSuppliers(e.target.value.trim());
    }, 250);
  });

  // Initial load
  loadSuppliers();
};
const setupStockPage = () => {
  const page = document.querySelector("[data-stock-page]");
  if (!page) return;

  // KPI Overview Elements
  const kpiTotalItems = document.querySelector("[data-kpi-total-items]");
  const kpiLowStock = document.querySelector("[data-kpi-low-stock]");
  const kpiLowStockCard = document.querySelector("[data-kpi-low-stock-card]");
  const kpiTotalPo = document.querySelector("[data-kpi-total-po]");
  const kpiTodayMovements = document.querySelector("[data-kpi-today-movements]");

  // 1. Items Elements
  const itemsList = document.querySelector("[data-stock-items-list]");
  const itemsEmpty = document.querySelector("[data-stock-items-empty]");
  const itemsCountBadge = document.querySelector("[data-items-count-badge]");
  const itemsSearch = document.querySelector("[data-items-search]");
  const itemTypeFilters = document.querySelectorAll("[data-filter-type]");
  const openCreateItemBtns = document.querySelectorAll("[data-open-create-item]");
  const stockQuickAddBtn = document.querySelector("[data-stock-quick-add]");

  // Item Details Modal
  const itemDetailModal = document.querySelector("[data-item-detail-modal]");
  const itemDetailCloseBtn = document.querySelector("[data-item-detail-close]");
  const itemDetailAvatar = document.querySelector("[data-item-detail-avatar]");
  const itemDetailName = document.querySelector("[data-item-detail-name]");
  const itemDetailMeta = document.querySelector("[data-item-detail-meta]");
  const itemDetailType = document.querySelector("[data-item-detail-type]");
  const itemDetailStock = document.querySelector("[data-item-detail-stock]");
  const itemDetailSelling = document.querySelector("[data-item-detail-selling]");
  const itemDetailCost = document.querySelector("[data-item-detail-cost]");
  const itemDetailMargin = document.querySelector("[data-item-detail-margin]");
  const itemDetailSku = document.querySelector("[data-item-detail-sku]");
  const itemDetailCategory = document.querySelector("[data-item-detail-category]");
  const itemDetailUnit = document.querySelector("[data-item-detail-unit]");
  const itemDetailMinStock = document.querySelector("[data-item-detail-min-stock]");
  const itemDetailDescription = document.querySelector("[data-item-detail-description]");
  const itemDetailEditBtn = document.querySelector("[data-item-detail-edit-btn]");
  const itemDetailAdjustBtn = document.querySelector("[data-item-detail-adjust-btn]");
  const itemDetailDeleteBtn = document.querySelector("[data-item-detail-delete-btn]");
  const itemStockRow = document.querySelector("[data-item-stock-row]");
  const itemMinStockRow = document.querySelector("[data-item-min-stock-row]");

  // Item Form Modal (Add / Edit)
  const itemFormModal = document.querySelector("[data-item-form-modal]");
  const itemFormCloseBtn = document.querySelector("[data-item-form-close]");
  const itemFormTitle = document.querySelector("[data-item-form-title]");
  const itemForm = document.querySelector("[data-item-form]");
  const itemFormError = document.querySelector("[data-item-form-error]");
  const itemFormSubmit = document.querySelector("[data-item-form-submit]");
  const itemFormId = document.querySelector("[data-item-form-id]");
  const itemFormType = document.querySelector("[data-item-form-type]");
  const typeChoiceBtns = document.querySelectorAll("[data-type-choice]");
  const productOnlyFields = document.querySelector("[data-product-only-fields]");
  const initialStockWrap = document.querySelector("[data-initial-stock-wrap]");
  const categorySelectEl = document.querySelector("[data-category-select]");
  const categoryValueInput = document.querySelector("[data-category-value]");
  const unitSelectEl = document.querySelector("[data-unit-select]");
  const newCategoryInput = document.querySelector("[data-new-category-input]");
  const statusField = document.querySelector("[data-status-field]");
  const itemVatField = document.querySelector("[data-item-vat-field]");
  const itemVatCheckbox = document.querySelector("[data-item-vat-checkbox]");
  const itemVatHint = document.querySelector("[data-item-vat-hint]");
  const itemTaxModeField = document.querySelector("[data-item-taxmode-field]");
  const itemTaxModeToggle = document.querySelector("[data-item-taxmode]");
  const itemTaxModeHint = document.querySelector("[data-item-taxmode-hint]");
  const syncItemTaxMode = () => {
    // The inclusive/exclusive switch only applies to taxable items.
    if (itemTaxModeField) itemTaxModeField.hidden = !(itemVatCheckbox && itemVatCheckbox.checked);
    if (itemTaxModeHint) itemTaxModeHint.textContent = (itemTaxModeToggle && itemTaxModeToggle.checked)
      ? "(VAT already in the price)"
      : "(VAT added on top)";
  };
  itemVatCheckbox?.addEventListener("change", syncItemTaxMode);
  itemTaxModeToggle?.addEventListener("change", syncItemTaxMode);

  // Stock Adjust Modal
  const adjustModal = document.querySelector("[data-stock-adjust-modal]");
  const adjustCloseBtn = document.querySelector("[data-stock-adjust-close]");
  const adjustForm = document.querySelector("[data-stock-adjust-form]");
  const adjustError = document.querySelector("[data-stock-adjust-error]");
  const adjustSubmit = document.querySelector("[data-stock-adjust-submit]");
  const adjustItemSelect = document.querySelector("[data-adjust-item-select]");
  const adjustItemValue = document.querySelector("[data-adjust-item-value]");
  const adjustTypeSelect = document.querySelector("[data-adjust-type-select]");
  const adjustPreview = document.querySelector("[data-adjust-preview]");
  const adjustCurrentStock = document.querySelector("[data-adjust-current-stock]");
  const openAdjustBtns = document.querySelectorAll("[data-open-stock-adjust]");

  // 2. Purchasing Elements
  const poList = document.querySelector("[data-po-list]");
  const poEmpty = document.querySelector("[data-po-empty]");
  const poCountBadge = document.querySelector("[data-po-count-badge]");
  const poSearch = document.querySelector("[data-po-search]");
  const poStatusFilters = document.querySelectorAll("[data-filter-po]");
  const openCreatePoBtns = document.querySelectorAll("[data-open-create-po]");

  // PO Create Modal
  const poCreateModal = document.querySelector("[data-po-create-modal]");
  const poCreateCloseBtn = document.querySelector("[data-po-create-close]");
  const poCreateForm = document.querySelector("[data-po-create-form]");
  const poCreateError = document.querySelector("[data-po-create-error]");
  const poCreateSubmit = document.querySelector("[data-po-create-submit]");
  const poSupplierSelect = document.querySelector("[data-po-supplier-select]");
  const poSupplierValue = document.querySelector("[data-po-supplier-value]");
  const poLinesContainer = document.querySelector("[data-po-lines-container]");
  const addPoLineBtn = document.querySelector("[data-add-po-line]");
  const poVatRow = document.querySelector("[data-po-vat-row]");
  const poVatRateLabel = document.querySelector("[data-po-vat-rate]");
  const poCalcSubtotal = document.querySelector("[data-po-calc-subtotal]");
  const poCalcTax = document.querySelector("[data-po-calc-tax]");
  const poCalcTotal = document.querySelector("[data-po-calc-total]");

  // PO Detail Modal
  const poDetailModal = document.querySelector("[data-po-detail-modal]");
  const poDetailCloseBtn = document.querySelector("[data-po-detail-close]");
  const poDetailNum = document.querySelector("[data-po-detail-num]");
  const poDetailSupplier = document.querySelector("[data-po-detail-supplier]");
  const poDetailStatusBadge = document.querySelector("[data-po-detail-status-badge]");
  const poDetailDate = document.querySelector("[data-po-detail-date]");
  const poDetailExpected = document.querySelector("[data-po-detail-expected]");
  const poDetailPhone = document.querySelector("[data-po-detail-phone]");
  const poDetailEmail = document.querySelector("[data-po-detail-email]");
  const poDetailItemsList = document.querySelector("[data-po-detail-items-list]");
  const poDetailGrandTotal = document.querySelector("[data-po-detail-grand-total]");
  const poDetailNotesWrap = document.querySelector("[data-po-detail-notes-wrap]");
  const poDetailNotes = document.querySelector("[data-po-detail-notes]");
  const poReceiveBtn = document.querySelector("[data-po-receive-btn]");
  const poDownloadPdfBtn = document.querySelector("[data-po-download-pdf-btn]");
  const poEmailBtn = document.querySelector("[data-po-email-btn]");
  const poCancelBtn = document.querySelector("[data-po-cancel-btn]");
  const poUncancelBtn = document.querySelector("[data-po-uncancel-btn]");

  // GRN Modal
  const grnModal = document.querySelector("[data-grn-modal]");
  const grnCloseBtn = document.querySelector("[data-grn-close]");
  const grnForm = document.querySelector("[data-grn-form]");
  const grnError = document.querySelector("[data-grn-error]");
  const grnSubmit = document.querySelector("[data-grn-submit]");
  const grnPoId = document.querySelector("[data-grn-po-id]");
  const grnPoNum = document.querySelector("[data-grn-po-num]");
  const grnItemsContainer = document.querySelector("[data-grn-items-container]");
  const grnReceiveAllBtn = document.querySelector("[data-grn-receive-all]");

  // 3. Movement Elements
  const movementsList = document.querySelector("[data-stock-movements-list]");
  const movementsEmpty = document.querySelector("[data-stock-movements-empty]");
  const movementsCountBadge = document.querySelector("[data-movements-count-badge]");
  const movementsSearch = document.querySelector("[data-movements-search]");
  const movementFilters = document.querySelectorAll("[data-filter-movement]");

  // In-memory state
  let cachedItems = [];
  let vatConfig = { enabled: false, rate: 0 };
  let cachedPOs = [];
  let cachedSuppliers = [];
  let cachedCategories = [];
  let currentItem = null;
  let currentPO = null;
  let activeItemType = "all";
  let activePoStatus = "all";
  let activeMovementType = "all";

  const formatCurrency = (amount, cur = "TZS") => {
    const val = Number(amount) || 0;
    return `${val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })} ${cur}`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr.replace(" ", "T"));
      return isNaN(d.getTime()) ? dateStr : ZipooDates.day(d);
    } catch {
      return dateStr;
    }
  };

  // ----------------------------------------
  // Section 1: Products & Services Logic
  // ----------------------------------------

  const setItemTypeChoice = (choice) => {
    if (itemFormType) itemFormType.value = choice;
    typeChoiceBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.typeChoice === choice);
    });
    if (productOnlyFields) {
      productOnlyFields.hidden = (choice === "service");
    }
    setSearchSelectValue(unitSelectEl, choice === "service" ? "service" : "pcs");
  };

  typeChoiceBtns.forEach((btn) => {
    btn.addEventListener("click", () => setItemTypeChoice(btn.dataset.typeChoice));
  });

  const CATEGORY_NEW_VALUE = "__new__";

  const setSearchSelectValue = (wrapper, value) => {
    const input = wrapper?.querySelector("[data-search-select-value]");
    if (!input) return;
    input.value = value;
    input.setAttribute("value", value);
    input.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const toggleNewCategoryInput = () => {
    if (!categoryValueInput || !newCategoryInput) return;
    const isNew = categoryValueInput.value === CATEGORY_NEW_VALUE;
    newCategoryInput.hidden = !isNew;
    if (isNew) {
      newCategoryInput.focus();
    } else {
      newCategoryInput.value = "";
    }
  };

  const populateCategorySelect = (categories = [], selected = "General") => {
    if (!categorySelectEl) return;
    const list = Array.isArray(categories) ? categories.slice() : [];
    if (!list.includes("General")) list.unshift("General");
    if (selected && selected !== CATEGORY_NEW_VALUE && !list.includes(selected)) {
      list.push(selected);
    }
    const seen = new Set();
    const options = list
      .filter((c) => c && !seen.has(c) && seen.add(c))
      .map((c) => ({ value: c, label: c }));
    options.push({ value: CATEGORY_NEW_VALUE, label: "+ New Category" });
    const target = (selected && selected !== CATEGORY_NEW_VALUE) ? selected : "General";
    setSearchSelectOptions(categorySelectEl, options, null, target);
    toggleNewCategoryInput();
  };

  categoryValueInput?.addEventListener("change", toggleNewCategoryInput);

  const renderItemsList = (items = []) => {
    if (!items || !items.length) {
      if (itemsList) itemsList.replaceChildren();
      if (itemsEmpty) itemsEmpty.hidden = false;
      return;
    }

    if (itemsEmpty) itemsEmpty.hidden = true;

    itemsList?.replaceChildren(...items.map((item) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "settings-list-row stock-item-row";
      row.dataset.itemId = String(item.id);
      row.style.display = "flex";
      row.style.alignItems = "center";
      row.style.justifyContent = "space-between";
      row.style.width = "100%";
      row.style.padding = "12px 14px";
      row.style.background = "#fff";
      row.style.border = "1px solid var(--color-line)";
      row.style.borderRadius = "10px";
      row.style.cursor = "pointer";

      const left = document.createElement("div");
      left.style.display = "flex";
      left.style.alignItems = "center";
      left.style.gap = "10px";
      left.style.textAlign = "left";

      const avatar = document.createElement("div");
      avatar.className = "customer-avatar";
      avatar.style.width = "38px";
      avatar.style.height = "38px";
      avatar.style.fontSize = "1.1rem";
      avatar.innerHTML = svgMarkup(item.type === "service" ? "bolt" : "box");

      const info = document.createElement("div");
      const name = document.createElement("div");
      name.style.fontWeight = "800";
      name.style.color = "var(--color-navy)";
      name.style.fontSize = "0.94rem";
      name.textContent = item.name;

      const sub = document.createElement("div");
      sub.style.fontSize = "0.78rem";
      sub.style.color = "var(--color-muted)";
      const codePart = item.sku ? `SKU: ${item.sku} • ` : "";
      sub.textContent = `${codePart}${item.category || "General"} • ${formatCurrency(item.selling_price)}`;

      info.append(name, sub);
      left.append(avatar, info);

      const right = document.createElement("div");
      right.style.display = "flex";
      right.style.alignItems = "center";
      right.style.gap = "8px";

      const stockBadge = document.createElement("span");
      if (item.type === "service") {
        stockBadge.className = "badge-stock service";
        stockBadge.textContent = "Service";
      } else if (item.current_stock <= 0) {
        stockBadge.className = "badge-stock out-of-stock";
        stockBadge.textContent = `0 ${item.unit}`;
      } else if (item.is_low_stock) {
        stockBadge.className = "badge-stock low-stock";
        stockBadge.textContent = `${item.current_stock} ${item.unit}`;
      } else {
        stockBadge.className = "badge-stock in-stock";
        stockBadge.textContent = `${item.current_stock} ${item.unit}`;
      }

      const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      chevron.setAttribute("viewBox", "0 0 512 512");
      chevron.setAttribute("aria-hidden", "true");
      chevron.style.width = "16px";
      chevron.style.height = "16px";
      chevron.style.stroke = "var(--color-muted)";
      chevron.style.fill = "none";
      chevron.style.strokeWidth = "32";
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "M184 112l144 144-144 144");
      chevron.append(path);

      right.append(stockBadge, chevron);
      row.append(left, right);

      row.addEventListener("click", () => openItemDetail(item));
      return row;
    }));
  };

  const loadItems = async (query = "") => {
    try {
      const params = new URLSearchParams();
      if (activeItemType === "product" || activeItemType === "service") {
        params.set("type", activeItemType);
      } else if (activeItemType === "low_stock") {
        params.set("low_stock", "1");
      }
      if (query) {
        params.set("q", query);
      }

      const res = await fetch(`${getBasePath()}api/items.php?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !data.ok) return;

      cachedItems = Array.isArray(data.items) ? data.items : [];
      if (data.vat) vatConfig = { enabled: !!data.vat.enabled, rate: Number(data.vat.rate) || 0 };
      renderItemsList(cachedItems);

      // Update KPI counters
      if (kpiTotalItems) kpiTotalItems.textContent = String(data.stats?.total || 0);
      if (kpiLowStock) kpiLowStock.textContent = String(data.stats?.low_stock || 0);
      if (kpiLowStockCard) {
        kpiLowStockCard.classList.toggle("alert", (data.stats?.low_stock || 0) > 0);
      }
      if (itemsCountBadge) {
        itemsCountBadge.textContent = `${data.stats?.total || 0} items`;
      }

      // Cache categories and refresh the category select (keep the user's current pick)
      if (Array.isArray(data.categories)) {
        cachedCategories = data.categories;
        if (categoryValueInput && categoryValueInput.value !== CATEGORY_NEW_VALUE) {
          populateCategorySelect(cachedCategories, categoryValueInput.value || "General");
        }
      }

      // Also populate adjust product search-select
      if (adjustItemSelect) {
        const prodItems = cachedItems.filter((i) => i.type === "product");
        const currentVal = adjustItemValue?.value || "";
        const options = prodItems.map((p) => ({
          value: String(p.id),
          label: `${p.name} (Stock: ${p.current_stock} ${p.unit})`,
        }));
        setSearchSelectOptions(adjustItemSelect, options, "Choose a product...", currentVal);
      }
    } catch {
      // Quiet fail if offline
    }
  };

  const openItemDetail = (item) => {
    currentItem = item;
    if (itemDetailAvatar) {
      itemDetailAvatar.innerHTML = svgMarkup(item.type === "service" ? "bolt" : "box");
    }
    if (itemDetailName) itemDetailName.textContent = item.name;
    if (itemDetailMeta) {
      itemDetailMeta.textContent = `${item.category || "General"} • ${item.type.toUpperCase()}`;
    }
    if (itemDetailType) itemDetailType.textContent = item.type;
    if (itemStockRow) itemStockRow.hidden = (item.type === "service");
    if (itemMinStockRow) itemMinStockRow.hidden = (item.type === "service");

    if (itemDetailStock) {
      const cls = item.current_stock <= 0 ? "out-of-stock" : (item.is_low_stock ? "low-stock" : "in-stock");
      itemDetailStock.innerHTML = `<span class="badge-stock ${cls}">${item.current_stock} ${item.unit}</span>`;
    }
    if (itemDetailSelling) itemDetailSelling.textContent = formatCurrency(item.selling_price);
    if (itemDetailCost) itemDetailCost.textContent = formatCurrency(item.cost_price);
    if (itemDetailMargin) {
      const marginVal = item.margin_percent || 0;
      itemDetailMargin.textContent = `${marginVal}%`;
    }
    if (itemDetailSku) itemDetailSku.textContent = item.sku || "-";
    if (itemDetailCategory) itemDetailCategory.textContent = item.category || "General";
    if (itemDetailUnit) itemDetailUnit.textContent = item.unit || "pcs";
    if (itemDetailMinStock) itemDetailMinStock.textContent = `${item.min_stock_alert} ${item.unit}`;
    if (itemDetailDescription) itemDetailDescription.textContent = item.description || "No description provided.";

    if (itemDetailAdjustBtn) itemDetailAdjustBtn.hidden = (item.type === "service");
    if (itemDetailModal) itemDetailModal.hidden = false;
  };

  const closeItemDetail = () => {
    if (itemDetailModal) itemDetailModal.hidden = true;
    currentItem = null;
  };

  const openCreateItemModal = () => {
    if (itemFormError) itemFormError.hidden = true;
    if (itemFormTitle) itemFormTitle.textContent = "Add Product / Service";
    if (itemFormId) itemFormId.value = "";
    itemForm?.reset();
    setItemTypeChoice("product");
    populateCategorySelect(cachedCategories, "General");
    if (statusField) statusField.hidden = true;
    if (initialStockWrap) initialStockWrap.hidden = false;
    if (itemVatField) itemVatField.hidden = false;
    if (itemVatCheckbox) itemVatCheckbox.checked = true; // new items default to taxable
    if (itemVatHint) itemVatHint.textContent = vatConfig.enabled ? "" : "(VAT is off — no tax applied yet)";
    if (itemTaxModeToggle) itemTaxModeToggle.checked = false; // default tax exclusive
    syncItemTaxMode();
    if (itemFormModal) itemFormModal.hidden = false;
    itemForm?.querySelector('input[name="name"]')?.focus();
  };

  const openEditItemModal = (item = currentItem) => {
    if (!item) return;
    currentItem = item;
    if (itemFormError) itemFormError.hidden = true;
    if (itemFormTitle) itemFormTitle.textContent = `Edit ${item.name}`;
    if (itemFormId) itemFormId.value = String(item.id);
    if (initialStockWrap) initialStockWrap.hidden = true;
    if (statusField) statusField.hidden = false;

    setItemTypeChoice(item.type || "product");
    populateCategorySelect(cachedCategories, item.category || "General");
    setSearchSelectValue(unitSelectEl, item.unit || "pcs");

    if (itemForm) {
      itemForm.elements["name"].value = item.name || "";
      itemForm.elements["selling_price"].value = groupThousands(Number(item.selling_price) || 0);
      itemForm.elements["cost_price"].value = groupThousands(Number(item.cost_price) || 0);
      itemForm.elements["min_stock_alert"].value = item.min_stock_alert ?? 5;
      itemForm.elements["sku"].value = item.sku || "";
      itemForm.elements["barcode"].value = item.barcode || "";
      itemForm.elements["description"].value = item.description || "";
      itemForm.elements["status"].value = item.status || "active";
    }

    if (itemVatField) itemVatField.hidden = false;
    if (itemVatCheckbox) itemVatCheckbox.checked = Number(item.vat_applicable ?? 1) === 1;
    if (itemVatHint) itemVatHint.textContent = vatConfig.enabled ? "" : "(VAT is off — no tax applied yet)";
    if (itemTaxModeToggle) itemTaxModeToggle.checked = Number(item.tax_inclusive ?? 0) === 1;
    syncItemTaxMode();

    if (itemDetailModal) itemDetailModal.hidden = true;
    if (itemFormModal) itemFormModal.hidden = false;
    itemForm?.querySelector('input[name="name"]')?.focus();
  };

  const closeItemFormModal = () => {
    if (itemFormModal) itemFormModal.hidden = true;
    if (itemFormError) itemFormError.hidden = true;
  };

  // Item Filter Tabs
  itemTypeFilters.forEach((btn) => {
    btn.addEventListener("click", () => {
      itemTypeFilters.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeItemType = btn.dataset.filterType || "all";
      loadItems(itemsSearch?.value.trim() || "");
    });
  });

  let itemSearchTimeout;
  itemsSearch?.addEventListener("input", (e) => {
    clearTimeout(itemSearchTimeout);
    itemSearchTimeout = setTimeout(() => {
      loadItems(e.target.value.trim());
    }, 250);
  });

  openCreateItemBtns.forEach((btn) => btn.addEventListener("click", openCreateItemModal));
  stockQuickAddBtn?.addEventListener("click", openCreateItemModal);
  itemDetailCloseBtn?.addEventListener("click", closeItemDetail);
  itemFormCloseBtn?.addEventListener("click", closeItemFormModal);

  itemDetailEditBtn?.addEventListener("click", () => {
    openEditItemModal(currentItem);
  });

  itemDetailDeleteBtn?.addEventListener("click", async () => {
    if (!currentItem) return;
    const itemToDelete = currentItem;
    const confirmed = await showConfirmModal({
      title: "Delete Item",
      message: `Are you sure you want to delete "${itemToDelete.name}"? If it has purchase order history, it will be deactivated.`,
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
      danger: true,
    });
    if (!confirmed) return;

    itemDetailDeleteBtn.disabled = true;
    try {
      const formData = new FormData();
      formData.set("action", "delete");
      formData.set("item_id", String(itemToDelete.id));

      const res = await fetch(`${getBasePath()}api/items.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to delete item.");
      }

      closeItemDetail();
      await loadItems(itemsSearch?.value.trim() || "");
      await showAppModal("Item Removed", data.message || "Item was removed successfully.");
    } catch (err) {
      await showAppModal("Error", err.message || "Could not delete item.");
    } finally {
      itemDetailDeleteBtn.disabled = false;
    }
  });

  attachThousandsFormatting(itemForm?.elements.selling_price);
  attachThousandsFormatting(itemForm?.elements.cost_price);
  document.querySelector("[data-item-barcode-scan]")?.addEventListener("click", () => codeScanner.open((text) => {
    const code = text.trim();
    if (code.length > 100) { // the most the barcode column holds
      const sw = getSavedLanguage() === "sw";
      showAppModal(sw ? "Msimbo ni mrefu mno" : "Code too long", sw ? "Skani barcode ya bidhaa badala yake." : "Scan the product's barcode instead.");
      return;
    }
    itemForm.elements.barcode.value = code;
  }));
  itemForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (itemFormError) itemFormError.hidden = true;
    if (itemFormSubmit) itemFormSubmit.disabled = true;

    try {
      const isEditing = Boolean(itemFormId?.value);

      // Resolve a brand-new category typed by the user
      const usingNewCategory = categoryValueInput && categoryValueInput.value === CATEGORY_NEW_VALUE;
      const newCat = (newCategoryInput?.value || "").trim();
      if (usingNewCategory && !newCat) {
        throw new Error("Please enter a name for the new category.");
      }

      const formData = new FormData(itemForm);
      formData.set("action", isEditing ? "update" : "create");
      // The server reads plain numbers, so "1,500" must go as "1500".
      ["selling_price", "cost_price"].forEach((name) => formData.set(name, String(formData.get(name) || "").replace(/,/g, "")));
      if (usingNewCategory) {
        formData.set("category", newCat);
      }
      // Honour the Taxable checkbox. The flag is stored regardless of whether VAT is
      // currently enabled, so turning VAT on later applies tax to the right items.
      const isTaxable = itemVatCheckbox && itemVatCheckbox.checked;
      formData.set("vat_applicable", isTaxable ? "1" : "0");
      formData.set("tax_inclusive", (isTaxable && itemTaxModeToggle && itemTaxModeToggle.checked) ? "1" : "0");

      const res = await fetch(`${getBasePath()}api/items.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to save item.");
      }

      closeItemFormModal();
      await loadItems(itemsSearch?.value.trim() || "");
      if (data.item) {
        openItemDetail(data.item);
      }
      await showAppModal("Saved Successfully", data.message || "Item details saved.");
    } catch (err) {
      if (itemFormError) {
        itemFormError.textContent = err.message || "Failed to save item.";
        itemFormError.hidden = false;
      }
    } finally {
      if (itemFormSubmit) itemFormSubmit.disabled = false;
    }
  });

  // ----------------------------------------
  // Section 2: Stock Adjustment Logic
  // ----------------------------------------

  const openStockAdjustModal = (preselectedItem = null) => {
    if (adjustError) adjustError.hidden = true;
    adjustForm?.reset();

    // Populate the product search-select
    const prodItems = cachedItems.filter((i) => i.type === "product");
    if (adjustItemSelect) {
      const options = prodItems.map((p) => ({
        value: String(p.id),
        label: `${p.name} (Stock: ${p.current_stock} ${p.unit})`,
      }));
      setSearchSelectOptions(adjustItemSelect, options, "Choose a product...", preselectedItem ? String(preselectedItem.id) : "");
    }
    // Reset the adjustment-type search-select label to its default ("add")
    setSearchSelectValue(adjustTypeSelect, "add");

    updateAdjustPreview();
    if (itemDetailModal) itemDetailModal.hidden = true;
    if (adjustModal) adjustModal.hidden = false;
  };

  const updateAdjustPreview = () => {
    const selectedId = adjustItemValue?.value;
    const match = cachedItems.find((i) => String(i.id) === String(selectedId));
    if (match && adjustPreview && adjustCurrentStock) {
      adjustCurrentStock.textContent = `${match.current_stock} ${match.unit}`;
      adjustPreview.hidden = false;
    } else if (adjustPreview) {
      adjustPreview.hidden = true;
    }
  };

  adjustItemValue?.addEventListener("change", updateAdjustPreview);
  openAdjustBtns.forEach((btn) => btn.addEventListener("click", () => openStockAdjustModal()));
  adjustCloseBtn?.addEventListener("click", () => {
    if (adjustModal) adjustModal.hidden = true;
  });

  itemDetailAdjustBtn?.addEventListener("click", () => {
    openStockAdjustModal(currentItem);
  });

  adjustForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (adjustError) adjustError.hidden = true;
    if (adjustSubmit) adjustSubmit.disabled = true;

    try {
      const formData = new FormData(adjustForm);
      formData.set("action", "adjust_stock");

      const res = await fetch(`${getBasePath()}api/items.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to adjust stock.");
      }

      if (adjustModal) adjustModal.hidden = true;
      await loadItems(itemsSearch?.value.trim() || "");
      await loadStockMovements();
      await showAppModal("Stock Adjusted", data.message || "Stock was updated successfully.");
    } catch (err) {
      if (adjustError) {
        adjustError.textContent = err.message || "Failed to adjust stock.";
        adjustError.hidden = false;
      }
    } finally {
      if (adjustSubmit) adjustSubmit.disabled = false;
    }
  });

  // ----------------------------------------
  // Section 3: Purchasing (PO & GRN) Logic
  // ----------------------------------------

  const loadSuppliersForPo = async () => {
    try {
      const res = await fetch(`${getBasePath()}api/suppliers.php`);
      if (!res.ok) return [];
      const data = await res.json();
      cachedSuppliers = Array.isArray(data.suppliers) ? data.suppliers : [];
      if (poSupplierSelect) {
        const options = cachedSuppliers.map((s) => ({
          value: String(s.id),
          label: `${s.supplier_name || s.full_name} (${s.phone || "No phone"})`,
        }));
        setSearchSelectOptions(poSupplierSelect, options, "Choose supplier...", "");
      }
      return cachedSuppliers;
    } catch {
      return [];
    }
  };

  const calculatePoTotals = () => {
    let subtotal = 0;
    let vatBase = 0;
    poLinesContainer?.querySelectorAll(".po-line-item-row").forEach((row) => {
      const qtyInput = row.querySelector('input[name="line_qty"]');
      const costInput = row.querySelector('input[name="line_cost"]');
      const selectValue = row.querySelector('[name="line_item_id"]');
      const totalSpan = row.querySelector("[data-line-total]");

      const qty = parseFloat(qtyInput?.value || "0") || 0;
      const cost = parseFloat(costInput?.value || "0") || 0;
      const lineTot = qty * cost;
      subtotal += lineTot;

      if (vatConfig.enabled) {
        const chosen = cachedItems.find((p) => String(p.id) === String(selectValue?.value || ""));
        if (chosen && Number(chosen.vat_applicable ?? 1) === 1) {
          vatBase += lineTot;
        }
      }

      if (totalSpan) {
        totalSpan.textContent = formatCurrency(lineTot);
      }
    });

    const taxRate = vatConfig.enabled ? vatConfig.rate : 0;
    const taxAmt = (vatBase * taxRate) / 100;
    const grandTot = subtotal + taxAmt;

    if (poVatRow) poVatRow.hidden = !vatConfig.enabled;
    if (poVatRateLabel) poVatRateLabel.textContent = String(taxRate);
    if (poCalcSubtotal) poCalcSubtotal.textContent = formatCurrency(subtotal);
    if (poCalcTax) poCalcTax.textContent = formatCurrency(taxAmt);
    if (poCalcTotal) poCalcTotal.textContent = formatCurrency(grandTot);
  };

  const addPoLineItem = () => {
    if (!poLinesContainer) return;
    const prodItems = cachedItems.filter((i) => i.type === "product");

    const row = document.createElement("div");
    row.className = "po-line-item-row";

    const select = createSearchSelectElement({
      name: "line_item_id",
      placeholder: "Select product...",
      required: true,
      options: prodItems.map((p) => ({ value: String(p.id), label: p.name })),
    });
    const selectValue = select.querySelector("[data-search-select-value]");

    const qtyInput = document.createElement("input");
    qtyInput.type = "text";
    qtyInput.inputMode = "numeric";
    qtyInput.name = "line_qty";
    qtyInput.value = "1";
    qtyInput.placeholder = "Qty";
    qtyInput.style.textAlign = "right";

    const costInput = document.createElement("input");
    costInput.type = "text";
    costInput.inputMode = "numeric";
    costInput.name = "line_cost";
    costInput.value = "0";
    costInput.placeholder = "Cost";
    costInput.style.textAlign = "right";

    selectValue?.addEventListener("change", () => {
      const chosen = prodItems.find((p) => String(p.id) === String(selectValue.value));
      costInput.value = chosen ? (chosen.cost_price || 0) : 0;
      calculatePoTotals();
    });

    qtyInput.addEventListener("input", calculatePoTotals);
    costInput.addEventListener("input", calculatePoTotals);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "icon-button";
    removeBtn.style.padding = "4px";
    removeBtn.style.color = "var(--color-danger)";
    removeBtn.innerHTML = `<svg viewBox="0 0 512 512" aria-hidden="true" style="width: 14px; height: 14px; stroke: currentColor; stroke-width: 48;"><path d="M112 112l288 288M400 112L112 400" /></svg>`;
    removeBtn.addEventListener("click", () => {
      row.remove();
      calculatePoTotals();
    });

    row.append(select, qtyInput, costInput, removeBtn);
    poLinesContainer.append(row);
    calculatePoTotals();
  };

  addPoLineBtn?.addEventListener("click", addPoLineItem);

  const openCreatePoModal = async () => {
    if (poCreateError) poCreateError.hidden = true;
    poCreateForm?.reset();
    if (poCreateForm) {
      poCreateForm.elements["order_date"].value = new Date().toISOString().split("T")[0];
    }
    await loadSuppliersForPo();
    if (poLinesContainer) poLinesContainer.replaceChildren();
    addPoLineItem(); // add initial item row
    calculatePoTotals();
    if (poCreateModal) poCreateModal.hidden = false;
  };

  const closeCreatePoModal = () => {
    if (poCreateModal) poCreateModal.hidden = true;
  };

  openCreatePoBtns.forEach((btn) => btn.addEventListener("click", openCreatePoModal));
  poCreateCloseBtn?.addEventListener("click", closeCreatePoModal);

  poCreateForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (poCreateError) poCreateError.hidden = true;
    if (poCreateSubmit) poCreateSubmit.disabled = true;

    try {
      const supplierId = poSupplierValue?.value;
      if (!supplierId) {
        throw new Error("Please select a vendor/supplier.");
      }

      const items = [];
      poLinesContainer?.querySelectorAll(".po-line-item-row").forEach((row) => {
        const select = row.querySelector('[name="line_item_id"]');
        const qtyInput = row.querySelector('input[name="line_qty"]');
        const costInput = row.querySelector('input[name="line_cost"]');
        const itemId = parseInt(select?.value || "0", 10);
        const qty = parseFloat(qtyInput?.value || "0");
        const cost = parseFloat(costInput?.value || "0");

        if (itemId > 0 && qty > 0) {
          items.push({ item_id: itemId, quantity: qty, unit_cost: cost });
        }
      });

      if (!items.length) {
        throw new Error("Please select at least one valid product for this purchase order.");
      }

      const formData = new FormData(poCreateForm);
      formData.set("action", "create_po");
      formData.set("items", JSON.stringify(items));

      const res = await fetch(`${getBasePath()}api/purchasing.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to create purchase order.");
      }

      closeCreatePoModal();
      await loadPurchaseOrders();
      if (data.po_id) {
        await loadSinglePoAndOpen(data.po_id);
      }
      await showAppModal("Purchase Order Created", data.message || "PO has been recorded.");
    } catch (err) {
      if (poCreateError) {
        poCreateError.textContent = err.message || "Failed to create purchase order.";
        poCreateError.hidden = false;
      }
    } finally {
      if (poCreateSubmit) poCreateSubmit.disabled = false;
    }
  });

  const renderPoList = (orders = []) => {
    if (!orders || !orders.length) {
      if (poList) poList.replaceChildren();
      if (poEmpty) poEmpty.hidden = false;
      return;
    }

    if (poEmpty) poEmpty.hidden = true;

    poList?.replaceChildren(...orders.map((po) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "settings-list-row po-row";
      row.dataset.poId = String(po.id);
      row.style.display = "flex";
      row.style.alignItems = "center";
      row.style.justifyContent = "space-between";
      row.style.width = "100%";
      row.style.padding = "12px 14px";
      row.style.background = "#fff";
      row.style.border = "1px solid var(--color-line)";
      row.style.borderRadius = "10px";
      row.style.cursor = "pointer";

      const left = document.createElement("div");
      left.style.display = "flex";
      left.style.alignItems = "center";
      left.style.gap = "10px";
      left.style.textAlign = "left";

      const avatar = document.createElement("div");
      avatar.className = "customer-avatar";
      avatar.style.width = "38px";
      avatar.style.height = "38px";
      avatar.style.fontSize = "1.1rem";
      avatar.innerHTML = svgMarkup("clipboard");

      const info = document.createElement("div");
      const name = document.createElement("div");
      name.style.fontWeight = "800";
      name.style.color = "var(--color-navy)";
      name.style.fontSize = "0.94rem";
      name.textContent = po.po_number;

      const sub = document.createElement("div");
      sub.style.fontSize = "0.78rem";
      sub.style.color = "var(--color-muted)";
      sub.textContent = `${po.supplier_name || "Supplier"} • ${formatDate(po.order_date)} • ${po.items_count || 1} items`;

      info.append(name, sub);
      left.append(avatar, info);

      const right = document.createElement("div");
      right.style.display = "flex";
      right.style.alignItems = "center";
      right.style.gap = "8px";

      const amountBadge = document.createElement("div");
      amountBadge.style.textAlign = "right";

      const amtVal = document.createElement("strong");
      amtVal.style.color = "var(--color-navy)";
      amtVal.style.fontSize = "0.92rem";
      amtVal.textContent = formatCurrency(po.total_amount);

      const statusTag = document.createElement("span");
      let statusCls = "pending";
      if (po.status === "received") statusCls = "approved";
      if (po.status === "cancelled") statusCls = "rejected";
      if (po.status === "sent") statusCls = "pending";
      statusTag.className = `badge-status ${statusCls}`;
      statusTag.style.display = "block";
      statusTag.style.marginTop = "2px";
      statusTag.textContent = (po.status || "draft").toUpperCase();

      amountBadge.append(amtVal, statusTag);

      const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      chevron.setAttribute("viewBox", "0 0 512 512");
      chevron.setAttribute("aria-hidden", "true");
      chevron.style.width = "16px";
      chevron.style.height = "16px";
      chevron.style.stroke = "var(--color-muted)";
      chevron.style.fill = "none";
      chevron.style.strokeWidth = "32";
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "M184 112l144 144-144 144");
      chevron.append(path);

      right.append(amountBadge, chevron);
      row.append(left, right);

      row.addEventListener("click", () => loadSinglePoAndOpen(po.id));
      return row;
    }));
  };

  const loadPurchaseOrders = async (query = "") => {
    try {
      const params = new URLSearchParams();
      if (activePoStatus !== "all") {
        params.set("status", activePoStatus);
      }
      if (query) {
        params.set("q", query);
      }

      const res = await fetch(`${getBasePath()}api/purchasing.php?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !data.ok) return;

      cachedPOs = Array.isArray(data.orders) ? data.orders : [];
      renderPoList(cachedPOs);

      if (kpiTotalPo) kpiTotalPo.textContent = String(data.stats?.total_orders || 0);
      if (poCountBadge) poCountBadge.textContent = `${data.stats?.total_orders || 0} orders`;
    } catch {
      // Quiet fail if offline
    }
  };

  const loadSinglePoAndOpen = async (poId) => {
    try {
      const res = await fetch(`${getBasePath()}api/purchasing.php?id=${poId}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !data.ok) return;

      currentPO = data.po;
      currentPO.items = data.items || [];
      currentPO.supplier = data.supplier || {};
      currentPO.goods_received = data.goods_received || [];

      openPoDetail(currentPO);
    } catch (e) {
      showAppModal("Error", "Could not load purchase order details: " + e.message);
    }
  };

  const openPoDetail = (po) => {
    if (poDetailNum) poDetailNum.textContent = po.po_number;
    if (poDetailSupplier) poDetailSupplier.textContent = po.supplier?.supplier_name || po.supplier_name || "Supplier";
    if (poDetailDate) poDetailDate.textContent = formatDate(po.order_date);
    if (poDetailExpected) poDetailExpected.textContent = formatDate(po.expected_date);
    if (poDetailPhone) poDetailPhone.textContent = po.supplier?.phone || "-";
    if (poDetailEmail) poDetailEmail.textContent = po.supplier?.email || "-";
    if (poDetailGrandTotal) poDetailGrandTotal.textContent = formatCurrency(po.total_amount);

    if (poDetailStatusBadge) {
      let statusCls = "pending";
      if (po.status === "received") statusCls = "approved";
      if (po.status === "cancelled") statusCls = "rejected";
      poDetailStatusBadge.className = `badge-status ${statusCls}`;
      poDetailStatusBadge.textContent = (po.status || "draft").toUpperCase();
    }

    if (poDetailNotesWrap && poDetailNotes) {
      if (po.notes) {
        poDetailNotes.textContent = po.notes;
        poDetailNotesWrap.hidden = false;
      } else {
        poDetailNotesWrap.hidden = true;
      }
    }

    // Render line items
    if (poDetailItemsList) {
      poDetailItemsList.innerHTML = (po.items || []).map((item, idx) => {
        const received = parseFloat(item.received_quantity || "0");
        const ordered = parseFloat(item.quantity || "0");
        const isFullyReceived = received >= ordered;
        const recBadge = isFullyReceived
          ? `<span class="badge-stock in-stock" style="font-size: 0.72rem;">Received ${received}/${ordered}</span>`
          : (received > 0 ? `<span class="badge-stock low-stock" style="font-size: 0.72rem;">Partial ${received}/${ordered}</span>` : `<span class="badge-stock" style="font-size: 0.72rem; background: #f1f5f9; color: var(--color-muted);">0/${ordered} received</span>`);

        return `
          <div style="padding: 10px 14px; border-bottom: 1px solid var(--color-line); display: flex; justify-content: space-between; align-items: center;">
            <div>
              <strong style="color: var(--color-navy); font-size: 0.9rem;">${idx + 1}. ${item.item_name}</strong>
              <div style="font-size: 0.78rem; color: var(--color-muted); margin-top: 2px;">
                ${item.quantity} pcs @ ${formatCurrency(item.unit_cost)}
              </div>
            </div>
            <div style="text-align: right;">
              <strong style="font-size: 0.92rem; color: var(--color-text);">${formatCurrency(item.line_total)}</strong>
              <div style="margin-top: 3px;">${recBadge}</div>
            </div>
          </div>
        `;
      }).join("");
    }

    // Toggle action buttons by status
    const isCancelled = po.status === "cancelled";
    if (poReceiveBtn) {
      poReceiveBtn.hidden = (po.status === "received" || isCancelled);
    }
    if (poCancelBtn) {
      poCancelBtn.hidden = (po.status === "received" || isCancelled || po.status === "partially_received");
    }
    if (poUncancelBtn) {
      poUncancelBtn.hidden = !isCancelled;
    }

    if (poDetailModal) poDetailModal.hidden = false;
  };

  poDetailCloseBtn?.addEventListener("click", () => {
    if (poDetailModal) poDetailModal.hidden = true;
    currentPO = null;
  });

  // Action: Download PDF
  poDownloadPdfBtn?.addEventListener("click", () => {
    if (!currentPO) return;
    const url = `${getBasePath()}api/purchasing.php?action=pdf&id=${currentPO.id}`;
    window.open(url, "_blank");
  });

  // Action: Email PO to Vendor
  poEmailBtn?.addEventListener("click", async () => {
    if (!currentPO) return;
    const defaultEmail = currentPO.supplier?.email || currentPO.supplier_email || "";
    const emailTo = await showPromptModal({
      title: "Email Purchase Order",
      message: "Enter the vendor email address to send the PO PDF:",
      placeholder: "vendor@example.com",
      defaultValue: defaultEmail,
      confirmLabel: "Send",
      inputType: "email",
    });
    if (!emailTo) return;

    poEmailBtn.disabled = true;
    const origText = poEmailBtn.textContent;
    poEmailBtn.textContent = "Sending Email...";

    try {
      const formData = new FormData();
      formData.set("action", "email_po");
      formData.set("po_id", String(currentPO.id));
      formData.set("email", emailTo.trim());

      const res = await fetch(`${getBasePath()}api/purchasing.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to send email.");
      }

      await showAppModal("Email Sent", data.message || `Purchase order PDF has been sent to ${emailTo}.`);
      await loadSinglePoAndOpen(currentPO.id);
    } catch (e) {
      await showAppModal("Email Error", e.message || "Could not send email.");
    } finally {
      poEmailBtn.disabled = false;
      poEmailBtn.textContent = origText;
    }
  });

  // Action: Cancel PO
  poCancelBtn?.addEventListener("click", async () => {
    if (!currentPO) return;
    const confirmed = await showConfirmModal({
      title: "Cancel Purchase Order",
      message: `Are you sure you want to cancel purchase order ${currentPO.po_number}?`,
      confirmLabel: "Cancel Order",
      cancelLabel: "Keep Order",
      danger: true,
    });
    if (!confirmed) return;

    try {
      const formData = new FormData();
      formData.set("action", "cancel_po");
      formData.set("po_id", String(currentPO.id));

      const res = await fetch(`${getBasePath()}api/purchasing.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to cancel order.");
      }

      if (poDetailModal) poDetailModal.hidden = true;
      await loadPurchaseOrders();
      await showAppModal("Order Cancelled", "The purchase order has been cancelled.");
    } catch (e) {
      showAppModal("Error", e.message);
    }
  });

  // Action: Reactivate (uncancel) PO
  poUncancelBtn?.addEventListener("click", async () => {
    if (!currentPO) return;
    const confirmed = await showConfirmModal({
      title: "Reactivate Purchase Order",
      message: `Reactivate purchase order ${currentPO.po_number}? It will return to Draft status.`,
      confirmLabel: "Reactivate",
      cancelLabel: "Keep Cancelled",
    });
    if (!confirmed) return;

    try {
      const formData = new FormData();
      formData.set("action", "uncancel_po");
      formData.set("po_id", String(currentPO.id));

      const res = await fetch(`${getBasePath()}api/purchasing.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to reactivate order.");
      }

      await loadPurchaseOrders();
      await loadSinglePoAndOpen(currentPO.id);
      await showAppModal("Order Reactivated", "The purchase order is back to Draft status.");
    } catch (e) {
      showAppModal("Error", e.message);
    }
  });

  // Action: Goods Receiving (GRN)
  const openGrnModal = (po = currentPO) => {
    if (!po) return;
    currentPO = po;
    if (grnError) grnError.hidden = true;
    grnForm?.reset();

    if (grnPoId) grnPoId.value = String(po.id);
    if (grnPoNum) grnPoNum.textContent = `${po.po_number} (${po.supplier?.supplier_name || po.supplier_name || "Supplier"})`;

    if (grnForm) {
      grnForm.elements["received_date"].value = new Date().toISOString().split("T")[0];
    }

    if (grnItemsContainer) {
      grnItemsContainer.innerHTML = (po.items || []).map((item) => {
        const ordered = parseFloat(item.quantity || "0");
        const received = parseFloat(item.received_quantity || "0");
        const remaining = Math.max(0, ordered - received);
        const isDone = remaining <= 0;

        return `
          <div class="grn-line-row" style="background: #fff; border: 1px solid var(--color-line); border-radius: 8px; padding: 10px; margin-bottom: 8px;" data-poi-id="${item.id}">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <strong style="font-size: 0.92rem; color: var(--color-navy);">${item.item_name}</strong>
              <span style="font-size: 0.8rem; color: var(--color-muted);">Ordered: ${ordered} | Remaining: <strong style="color: ${isDone ? 'var(--color-muted)' : 'var(--color-blue)'};">${remaining}</strong></span>
            </div>
            ${isDone ? `
              <div style="font-size: 0.82rem; color: #047857; font-weight: 700;">${svgMarkup("check", { size: 13, style: "vertical-align:-2px;" })} Fully received</div>
            ` : `
              <div style="display: flex; align-items: center; gap: 8px;">
                <label style="font-size: 0.8rem; color: var(--color-muted); white-space: nowrap;">Receiving now:</label>
                <input type="text" inputmode="numeric" max="${remaining}" value="${remaining}" class="grn-qty-input" data-remaining="${remaining}" style="height: 36px; text-align: right;" required>
                <span style="font-size: 0.82rem; color: var(--color-muted);">${item.unit || "pcs"}</span>
              </div>
            `}
          </div>
        `;
      }).join("");
    }

    if (grnModal) grnModal.hidden = false;
  };

  poReceiveBtn?.addEventListener("click", () => openGrnModal(currentPO));
  grnCloseBtn?.addEventListener("click", () => {
    if (grnModal) grnModal.hidden = true;
  });

  grnReceiveAllBtn?.addEventListener("click", () => {
    grnItemsContainer?.querySelectorAll(".grn-line-row").forEach((row) => {
      const input = row.querySelector(".grn-qty-input");
      if (input && input.dataset.remaining) {
        input.value = input.dataset.remaining;
      }
    });
  });

  grnForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (grnError) grnError.hidden = true;
    if (grnSubmit) grnSubmit.disabled = true;

    try {
      const itemsToReceive = [];
      grnItemsContainer?.querySelectorAll(".grn-line-row").forEach((row) => {
        const poiId = parseInt(row.dataset.poiId || "0", 10);
        const input = row.querySelector(".grn-qty-input");
        if (input) {
          const qty = parseFloat(input.value || "0");
          if (poiId > 0 && qty > 0) {
            itemsToReceive.push({ po_item_id: poiId, quantity_received: qty });
          }
        }
      });

      if (!itemsToReceive.length) {
        throw new Error("Please enter quantities to receive for at least one item.");
      }

      const formData = new FormData(grnForm);
      formData.set("action", "receive_goods");
      formData.set("items", JSON.stringify(itemsToReceive));

      const res = await fetch(`${getBasePath()}api/purchasing.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Failed to receive goods.");
      }

      if (grnModal) grnModal.hidden = true;
      await loadItems();
      await loadStockMovements();
      await loadPurchaseOrders();

      if (currentPO?.id) {
        await loadSinglePoAndOpen(currentPO.id);
      }

      await showAppModal("Goods Received", data.message || "Inventory stock was successfully updated.");
    } catch (err) {
      if (grnError) {
        grnError.textContent = err.message || "Failed to receive goods.";
        grnError.hidden = false;
      }
    } finally {
      if (grnSubmit) grnSubmit.disabled = false;
    }
  });

  // PO Filter Tabs
  poStatusFilters.forEach((btn) => {
    btn.addEventListener("click", () => {
      poStatusFilters.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activePoStatus = btn.dataset.filterPo || "all";
      loadPurchaseOrders(poSearch?.value.trim() || "");
    });
  });

  let poSearchTimeout;
  poSearch?.addEventListener("input", (e) => {
    clearTimeout(poSearchTimeout);
    poSearchTimeout = setTimeout(() => {
      loadPurchaseOrders(e.target.value.trim());
    }, 250);
  });

  // ----------------------------------------
  // Section 4: Stock Movement Ledger Logic
  // ----------------------------------------

  const renderMovementsList = (movements = []) => {
    if (!movements || !movements.length) {
      if (movementsList) movementsList.replaceChildren();
      if (movementsEmpty) movementsEmpty.hidden = false;
      return;
    }

    if (movementsEmpty) movementsEmpty.hidden = true;

    movementsList?.replaceChildren(...movements.map((m) => {
      const row = document.createElement("div");
      row.className = "settings-list-row movement-row";
      row.style.display = "flex";
      row.style.alignItems = "center";
      row.style.justifyContent = "space-between";
      row.style.width = "100%";
      row.style.padding = "12px 14px";
      row.style.background = "#fff";
      row.style.border = "1px solid var(--color-line)";
      row.style.borderRadius = "10px";

      const qty = parseFloat(m.quantity || "0");
      const isPositive = qty > 0;

      const left = document.createElement("div");
      left.style.display = "flex";
      left.style.alignItems = "center";
      left.style.gap = "10px";
      left.style.textAlign = "left";

      const avatar = document.createElement("div");
      avatar.className = "customer-avatar";
      avatar.style.width = "38px";
      avatar.style.height = "38px";
      avatar.style.fontSize = "1rem";
      avatar.style.background = isPositive ? "rgba(16, 185, 129, 0.12)" : "rgba(239, 68, 68, 0.12)";
      avatar.style.color = isPositive ? "#047857" : "#b91c1c";
      avatar.textContent = isPositive ? "↑" : "↓";

      const info = document.createElement("div");
      const name = document.createElement("div");
      name.style.fontWeight = "800";
      name.style.color = "var(--color-navy)";
      name.style.fontSize = "0.92rem";
      name.textContent = m.item_name || "Item";

      const sub = document.createElement("div");
      sub.style.fontSize = "0.78rem";
      sub.style.color = "var(--color-muted)";
      const refPart = m.reference_id ? `${m.reference_id} • ` : "";
      sub.textContent = `${refPart}${formatDate(m.created_at)} • by ${m.user_name || "User"}`;

      info.append(name, sub);
      left.append(avatar, info);

      const right = document.createElement("div");
      right.style.textAlign = "right";

      const changeVal = document.createElement("strong");
      changeVal.style.fontSize = "0.95rem";
      changeVal.style.color = isPositive ? "#047857" : "#b91c1c";
      changeVal.textContent = `${isPositive ? "+" : ""}${qty} ${m.item_unit || "pcs"}`;

      const balanceVal = document.createElement("div");
      balanceVal.style.fontSize = "0.75rem";
      balanceVal.style.color = "var(--color-muted)";
      balanceVal.textContent = `Balance: ${m.new_stock} ${m.item_unit || "pcs"}`;

      right.append(changeVal, balanceVal);
      row.append(left, right);

      return row;
    }));
  };

  const loadStockMovements = async (query = "") => {
    try {
      const params = new URLSearchParams();
      if (activeMovementType !== "all") {
        params.set("movement_type", activeMovementType);
      }
      if (query) {
        params.set("q", query);
      }

      const res = await fetch(`${getBasePath()}api/stock-movements.php?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !data.ok) return;

      const movements = Array.isArray(data.movements) ? data.movements : [];
      renderMovementsList(movements);

      if (kpiTodayMovements) kpiTodayMovements.textContent = String(data.stats?.today_movements || 0);
      if (movementsCountBadge) movementsCountBadge.textContent = `${data.stats?.total_movements || 0} entries`;
    } catch {
      // Quiet fail if offline
    }
  };

  movementFilters.forEach((btn) => {
    btn.addEventListener("click", () => {
      movementFilters.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeMovementType = btn.dataset.filterMovement || "all";
      loadStockMovements(movementsSearch?.value.trim() || "");
    });
  });

  let movementSearchTimeout;
  movementsSearch?.addEventListener("input", (e) => {
    clearTimeout(movementSearchTimeout);
    movementSearchTimeout = setTimeout(() => {
      loadStockMovements(e.target.value.trim());
    }, 250);
  });

  // ----------------------------------------
  // Section workspaces (tap-to-open fullscreen)
  // ----------------------------------------
  const itemsWorkspace = document.querySelector("[data-items-workspace]");
  const purchasingWorkspace = document.querySelector("[data-purchasing-workspace]");
  const movementsWorkspace = document.querySelector("[data-movements-workspace]");

  const openWorkspace = (el, refresh) => {
    if (!el) return;
    el.hidden = false;
    if (typeof refresh === "function") refresh();
  };
  const closeWorkspace = (el) => {
    if (el) el.hidden = true;
  };

  document.querySelectorAll("[data-open-items-workspace]").forEach((btn) => {
    btn.addEventListener("click", () => openWorkspace(itemsWorkspace, () => loadItems(itemsSearch?.value.trim() || "")));
  });
  document.querySelector("[data-items-workspace-close]")?.addEventListener("click", () => closeWorkspace(itemsWorkspace));

  document.querySelectorAll("[data-open-purchasing-workspace]").forEach((btn) => {
    btn.addEventListener("click", () => openWorkspace(purchasingWorkspace, () => loadPurchaseOrders(poSearch?.value.trim() || "")));
  });
  document.querySelector("[data-purchasing-workspace-close]")?.addEventListener("click", () => closeWorkspace(purchasingWorkspace));

  document.querySelectorAll("[data-open-movements-workspace]").forEach((btn) => {
    btn.addEventListener("click", () => openWorkspace(movementsWorkspace, () => loadStockMovements(movementsSearch?.value.trim() || "")));
  });
  document.querySelector("[data-movements-workspace-close]")?.addEventListener("click", () => closeWorkspace(movementsWorkspace));

  // ----------------------------------------
  // Warehouses (registry + default)
  // ----------------------------------------
  const warehousesWorkspace = document.querySelector("[data-warehouses-workspace]");
  const warehousesList = document.querySelector("[data-warehouses-list]");
  const warehousesEmpty = document.querySelector("[data-warehouses-empty]");
  const warehousesCountBadge = document.querySelector("[data-warehouses-count-badge]");
  const warehouseFormModal = document.querySelector("[data-warehouse-form-modal]");
  const warehouseForm = document.querySelector("[data-warehouse-form]");
  const warehouseFormTitle = document.querySelector("[data-warehouse-form-title]");
  const warehouseFormId = document.querySelector("[data-warehouse-form-id]");
  const warehouseFormDefault = document.querySelector("[data-warehouse-form-default]");
  const warehouseFormError = document.querySelector("[data-warehouse-form-error]");
  const warehouseFormSubmit = document.querySelector("[data-warehouse-form-submit]");

  const escWh = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let warehouseCache = [];

  const renderWarehouses = (list = []) => {
    warehouseCache = list;
    if (warehousesCountBadge) warehousesCountBadge.textContent = `${list.length} location${list.length === 1 ? "" : "s"}`;
    if (!list.length) {
      warehousesList?.replaceChildren();
      if (warehousesEmpty) warehousesEmpty.hidden = false;
      return;
    }
    if (warehousesEmpty) warehousesEmpty.hidden = true;
    if (warehousesList) {
      warehousesList.innerHTML = list.map((w) => {
        const meta = [w.code, w.location].filter(Boolean).map(escWh).join(" • ") || "No code or location";
        const defBadge = w.is_default ? ` <span class="badge-stock in-stock">Default</span>` : "";
        const setDefaultBtn = w.is_default ? "" : `<button type="button" class="btn btn-outline btn-sm warehouse-action-btn" data-wh-set-default="${w.id}" aria-label="Set default" title="Set default">${svgMarkup("check", { size: 15 })}<span class="warehouse-action-label">Set default</span></button>`;
        return `
          <div class="settings-list-row" style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:12px 14px;background:#fff;border:1px solid var(--color-line);border-radius:10px;">
            <div style="text-align:left;min-width:0;">
              <div style="font-weight:800;color:var(--color-navy);font-size:0.94rem;">${escWh(w.name)}${defBadge}</div>
              <div style="font-size:0.78rem;color:var(--color-muted);">${meta}</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;flex:0 0 auto;">
              <button type="button" class="btn btn-primary btn-sm warehouse-action-btn" data-wh-stock="${w.id}" aria-label="View stock" title="Stock">${svgMarkup("warehouse", { size: 15 })}<span class="warehouse-action-label">Stock</span></button>
              ${setDefaultBtn}
              <button type="button" class="btn btn-outline btn-sm warehouse-action-btn" data-wh-edit="${w.id}" aria-label="Edit warehouse" title="Edit">${svgMarkup("clipboard", { size: 15 })}<span class="warehouse-action-label">Edit</span></button>
              <button type="button" class="btn btn-danger-outline btn-sm warehouse-action-btn" data-wh-delete="${w.id}" aria-label="Delete warehouse" title="Delete">${svgMarkup("close", { size: 15 })}<span class="warehouse-action-label">Delete</span></button>
            </div>
          </div>`;
      }).join("");
    }
  };

  const loadWarehouses = async () => {
    try {
      const res = await fetch(`${getBasePath()}api/warehouses.php`);
      const data = await res.json();
      if (res.ok && data.ok) renderWarehouses(data.warehouses || []);
    } catch {
      /* offline: keep whatever is rendered */
    }
  };

  const openWarehouseForm = (warehouse = null) => {
    if (!warehouseForm) return;
    warehouseForm.reset();
    if (warehouseFormError) warehouseFormError.hidden = true;
    if (warehouseFormId) warehouseFormId.value = warehouse ? String(warehouse.id) : "";
    if (warehouseFormTitle) warehouseFormTitle.textContent = warehouse ? "Edit Warehouse" : "Add Warehouse";
    if (warehouse) {
      warehouseForm.elements.name.value = warehouse.name || "";
      warehouseForm.elements.code.value = warehouse.code || "";
      warehouseForm.elements.location.value = warehouse.location || "";
      if (warehouseFormDefault) { warehouseFormDefault.checked = !!warehouse.is_default; warehouseFormDefault.disabled = !!warehouse.is_default; }
    } else if (warehouseFormDefault) {
      warehouseFormDefault.disabled = false;
    }
    if (warehouseFormModal) warehouseFormModal.hidden = false;
  };

  // Per-warehouse stock view (products listed under one warehouse; stock is global in this MVP).
  const warehouseStockWorkspace = document.querySelector("[data-warehouse-stock-workspace]");
  const warehouseStockTitle = document.querySelector("[data-warehouse-stock-title]");
  const warehouseProductsList = document.querySelector("[data-warehouse-products-list]");
  const warehouseProductsEmpty = document.querySelector("[data-warehouse-products-empty]");
  const warehouseProductsBadge = document.querySelector("[data-warehouse-products-badge]");
  const warehouseProductsSearch = document.querySelector("[data-warehouse-products-search]");
  let warehouseProductsCache = [];
  let currentStockWarehouse = null;

  const renderWarehouseProducts = (list = []) => {
    warehouseProductsCache = list;
    if (warehouseProductsBadge) warehouseProductsBadge.textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;
    if (!list.length) {
      warehouseProductsList?.replaceChildren();
      if (warehouseProductsEmpty) warehouseProductsEmpty.hidden = false;
      return;
    }
    if (warehouseProductsEmpty) warehouseProductsEmpty.hidden = true;
    warehouseProductsList.innerHTML = list.map((p) => {
      const stock = Number(p.warehouse_qty) || 0;
      const stockCls = stock <= 0 ? "out-of-stock" : (p.is_low_stock ? "low-stock" : "in-stock");
      const stockTxt = `${stock} ${escWh(p.unit || "")}`.trim();
      const sub = [p.sku ? `SKU: ${escWh(p.sku)}` : "", escWh(p.category || "General")].filter(Boolean).join(" • ");
      return `
        <div class="settings-list-row" style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:12px 14px;background:#fff;border:1px solid var(--color-line);border-radius:10px;">
          <div style="min-width:0;text-align:left;">
            <div style="font-weight:800;color:var(--color-navy);font-size:0.92rem;">${escWh(p.name)}</div>
            <div style="font-size:0.78rem;color:var(--color-muted);">${sub}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex:0 0 auto;">
            <span class="badge-stock ${stockCls}">${stockTxt}</span>
            <button type="button" class="btn btn-outline btn-sm" data-wh-transfer="${p.id}">Transfer</button>
            <button type="button" class="btn btn-outline btn-sm" data-wh-view-product="${p.id}">View</button>
          </div>
        </div>`;
    }).join("");
  };

  const loadWarehouseProducts = async (query = "") => {
    if (!currentStockWarehouse) return;
    try {
      const params = new URLSearchParams({ stock_warehouse_id: String(currentStockWarehouse.id) });
      if (query) params.set("q", query);
      const res = await fetch(`${getBasePath()}api/warehouses.php?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.ok) renderWarehouseProducts(Array.isArray(data.products) ? data.products : []);
    } catch {
      /* offline: keep current */
    }
  };

  const openWarehouseStock = (warehouse) => {
    if (!warehouse) return;
    currentStockWarehouse = warehouse;
    if (warehouseStockTitle) warehouseStockTitle.textContent = `${warehouse.name} — Stock`;
    if (warehouseProductsSearch) warehouseProductsSearch.value = "";
    openWorkspace(warehouseStockWorkspace, () => loadWarehouseProducts(""));
  };

  let whProductsSearchTimeout;
  warehouseProductsSearch?.addEventListener("input", (e) => {
    clearTimeout(whProductsSearchTimeout);
    whProductsSearchTimeout = setTimeout(() => loadWarehouseProducts(e.target.value.trim()), 250);
  });

  warehouseProductsList?.addEventListener("click", async (e) => {
    const transferId = e.target.closest("[data-wh-transfer]")?.dataset.whTransfer;
    if (transferId) {
      const product = warehouseProductsCache.find((x) => String(x.id) === String(transferId));
      if (product) openStockTransfer(product);
      return;
    }
    const viewId = e.target.closest("[data-wh-view-product]")?.dataset.whViewProduct;
    if (!viewId) return;
    try {
      const res = await fetch(`${getBasePath()}api/items.php?id=${encodeURIComponent(viewId)}`);
      const data = await res.json();
      if (res.ok && data.ok && data.item) openItemDetail(data.item);
    } catch { /* offline */ }
  });

  // ---- Stock transfer between warehouses ----
  const stockTransferModal = document.querySelector("[data-stock-transfer-modal]");
  const stockTransferForm = document.querySelector("[data-stock-transfer-form]");
  const stockTransferItemName = document.querySelector("[data-stock-transfer-item]");
  const stockTransferItemId = document.querySelector("[data-stock-transfer-item-id]");
  const stockTransferFromId = document.querySelector("[data-stock-transfer-from-id]");
  const stockTransferFromName = document.querySelector("[data-stock-transfer-from-name]");
  const stockTransferTo = document.querySelector("[data-stock-transfer-to]");
  const stockTransferAvail = document.querySelector("[data-stock-transfer-avail]");
  const stockTransferError = document.querySelector("[data-stock-transfer-error]");
  const stockTransferSubmit = document.querySelector("[data-stock-transfer-submit]");

  const openStockTransfer = (product) => {
    if (!stockTransferForm || !currentStockWarehouse) return;
    stockTransferForm.reset();
    if (stockTransferError) stockTransferError.hidden = true;
    if (stockTransferItemName) stockTransferItemName.textContent = product.name;
    if (stockTransferItemId) stockTransferItemId.value = String(product.id);
    if (stockTransferFromId) stockTransferFromId.value = String(currentStockWarehouse.id);
    if (stockTransferFromName) stockTransferFromName.textContent = currentStockWarehouse.name;
    if (stockTransferAvail) stockTransferAvail.textContent = `Available here: ${Number(product.warehouse_qty) || 0} ${product.unit || ""}`.trim();
    if (stockTransferTo) {
      const others = warehouseCache.filter((w) => String(w.id) !== String(currentStockWarehouse.id));
      stockTransferTo.innerHTML = others.length
        ? others.map((w) => `<option value="${w.id}">${escWh(w.name)}${w.is_default ? " (default)" : ""}</option>`).join("")
        : `<option value="">No other warehouse</option>`;
    }
    if (stockTransferModal) stockTransferModal.hidden = false;
  };

  document.querySelector("[data-stock-transfer-close]")?.addEventListener("click", () => { if (stockTransferModal) stockTransferModal.hidden = true; });

  stockTransferForm?.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (stockTransferError) stockTransferError.hidden = true;
    const toId = stockTransferTo?.value || "";
    const qty = parseFloat(String(stockTransferForm.elements.quantity.value).replace(/[^0-9.\-]/g, "")) || 0;
    if (!toId) { if (stockTransferError) { stockTransferError.textContent = "Choose a destination warehouse."; stockTransferError.hidden = false; } return; }
    if (qty <= 0) { if (stockTransferError) { stockTransferError.textContent = "Enter a quantity greater than zero."; stockTransferError.hidden = false; } return; }
    if (stockTransferSubmit) stockTransferSubmit.disabled = true;
    try {
      const body = new FormData();
      body.set("action", "transfer_stock");
      body.set("from_warehouse_id", stockTransferFromId.value);
      body.set("to_warehouse_id", toId);
      body.set("item_id", stockTransferItemId.value);
      body.set("quantity", String(qty));
      body.set("notes", stockTransferForm.elements.notes.value.trim());
      const res = await fetch(`${getBasePath()}api/warehouses.php`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not transfer stock.");
      if (stockTransferModal) stockTransferModal.hidden = true;
      await loadWarehouseProducts(warehouseProductsSearch?.value.trim() || "");
    } catch (err) {
      if (stockTransferError) { stockTransferError.textContent = err.message || "Could not transfer stock."; stockTransferError.hidden = false; }
    } finally {
      if (stockTransferSubmit) stockTransferSubmit.disabled = false;
    }
  });

  document.querySelectorAll("[data-open-warehouses-workspace]").forEach((btn) => {
    btn.addEventListener("click", () => openWorkspace(warehousesWorkspace, loadWarehouses));
  });
  document.querySelector("[data-warehouses-workspace-close]")?.addEventListener("click", () => closeWorkspace(warehousesWorkspace));
  document.querySelector("[data-warehouse-stock-close]")?.addEventListener("click", () => closeWorkspace(warehouseStockWorkspace));
  document.querySelectorAll("[data-open-create-warehouse]").forEach((btn) => btn.addEventListener("click", () => openWarehouseForm(null)));
  document.querySelector("[data-warehouse-form-close]")?.addEventListener("click", () => { if (warehouseFormModal) warehouseFormModal.hidden = true; });

  warehousesList?.addEventListener("click", async (e) => {
    const editId = e.target.closest("[data-wh-edit]")?.dataset.whEdit;
    const delId = e.target.closest("[data-wh-delete]")?.dataset.whDelete;
    const defId = e.target.closest("[data-wh-set-default]")?.dataset.whSetDefault;
    const stockId = e.target.closest("[data-wh-stock]")?.dataset.whStock;
    if (stockId) {
      const w = warehouseCache.find((x) => String(x.id) === String(stockId));
      if (w) openWarehouseStock(w);
      return;
    }
    if (editId) {
      const w = warehouseCache.find((x) => String(x.id) === String(editId));
      if (w) openWarehouseForm(w);
      return;
    }
    if (defId) {
      const body = new FormData(); body.set("action", "set_default"); body.set("warehouse_id", defId);
      try {
        const res = await fetch(`${getBasePath()}api/warehouses.php`, { method: "POST", body });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.message || "Could not update.");
        renderWarehouses(data.warehouses || []);
      } catch (err) { await showAppModal("Warehouses", err.message || "Please try again."); }
      return;
    }
    if (delId) {
      const w = warehouseCache.find((x) => String(x.id) === String(delId));
      const confirmed = await showConfirmModal({ title: "Delete warehouse", message: `Delete "${w?.name || "this warehouse"}"? This cannot be undone.`, confirmLabel: "Delete", danger: true });
      if (!confirmed) return;
      const body = new FormData(); body.set("action", "delete"); body.set("warehouse_id", delId);
      try {
        const res = await fetch(`${getBasePath()}api/warehouses.php`, { method: "POST", body });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.message || "Could not delete.");
        renderWarehouses(data.warehouses || []);
      } catch (err) { await showAppModal("Warehouses", err.message || "Please try again."); }
    }
  });

  warehouseForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (warehouseFormError) warehouseFormError.hidden = true;
    const name = warehouseForm.elements.name.value.trim();
    if (!name) {
      if (warehouseFormError) { warehouseFormError.textContent = "Warehouse name is required."; warehouseFormError.hidden = false; }
      return;
    }
    if (warehouseFormSubmit) warehouseFormSubmit.disabled = true;
    try {
      const id = warehouseFormId?.value || "";
      const body = new FormData();
      body.set("action", id ? "update" : "create");
      if (id) body.set("warehouse_id", id);
      body.set("name", name);
      body.set("code", warehouseForm.elements.code.value.trim());
      body.set("location", warehouseForm.elements.location.value.trim());
      if (warehouseFormDefault?.checked) body.set("is_default", "1");
      const res = await fetch(`${getBasePath()}api/warehouses.php`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not save warehouse.");
      renderWarehouses(data.warehouses || []);
      if (warehouseFormModal) warehouseFormModal.hidden = true;
    } catch (err) {
      if (warehouseFormError) { warehouseFormError.textContent = err.message || "Could not save warehouse."; warehouseFormError.hidden = false; }
    } finally {
      if (warehouseFormSubmit) warehouseFormSubmit.disabled = false;
    }
  });

  // Initial Data Loads (populate KPIs + hub counters)
  loadItems();
  loadPurchaseOrders();
  loadStockMovements();
  loadWarehouses();

  const stockParams = new URLSearchParams(window.location.search);
  const stockWs = stockParams.get("workspace") || stockParams.get("view");
  if (stockWs === "items" || stockParams.get("filter") === "service" || stockParams.get("filter") === "low_stock") {
    openWorkspace(itemsWorkspace, () => {
      loadItems(itemsSearch?.value.trim() || "");
      if (stockParams.get("filter") === "service") {
        document.querySelector("[data-filter-type='service']")?.click();
      } else if (stockParams.get("filter") === "low_stock") {
        document.querySelector("[data-filter-type='low_stock']")?.click();
      }
    });
  }
};

const setupSalesPage = () => {
  const page = document.querySelector("[data-sales-page]");
  if (!page) return;

  // ---- Local helpers ----
  const formatCurrency = (amount, cur = "TZS") => {
    const val = Number(amount) || 0;
    return `${cur} ${val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };
  const formatAmount = (amount) => {
    const val = Number(amount) || 0;
    return val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  };
  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(String(dateStr).replace(" ", "T"));
      return isNaN(d.getTime()) ? dateStr : ZipooDates.day(d);
    } catch {
      return dateStr;
    }
  };
  const num = (v) => parseFloat(String(v ?? "").replace(/[^0-9.\-]/g, "")) || 0;
  const setSSValue = (wrapper, value) => {
    const input = wrapper?.querySelector("[data-search-select-value]");
    if (!input) return;
    input.value = value;
    input.setAttribute("value", value);
    input.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const statusClass = (eff) => {
    if (eff === "paid") return "approved";
    if (eff === "overdue" || eff === "cancelled") return "rejected";
    return "pending";
  };
  const salesSw = () => getSavedLanguage() === "sw";
  const salesLabel = (en, sw) => salesSw() ? sw : en;
  const invoiceCountLabel = (count) => salesSw() ? `Ankara ${count}` : `${count} invoice${Number(count) === 1 ? "" : "s"}`;
  const debtCountLabel = (count) => salesSw() ? `Madeni ${count}` : `${count} debt${Number(count) === 1 ? "" : "s"}`;
  const saleCountLabel = (count) => salesSw() ? `Mauzo ${count}` : `${count} sale${Number(count) === 1 ? "" : "s"}`;
  const soldQtyLabel = (qty) => salesSw() ? `${qty.toLocaleString()} zimeuzwa` : `${qty.toLocaleString()} sold`;
  const shiftSalesTitle = (id) => salesSw() ? `Mauzo ya Zamu #${id || ""}` : `Shift #${id || ""} Sales`;
  const shiftReportsTitle = (id) => salesSw() ? `Ripoti za Zamu #${id}` : `Shift #${id} Reports`;

  // ---- Workspaces ----
  const posWorkspace = document.querySelector("[data-pos-workspace]");
  const invoicesWorkspace = document.querySelector("[data-invoices-workspace]");
  const reportsWorkspace = document.querySelector("[data-reports-workspace]");
  const openWorkspace = (el) => { if (el) el.hidden = false; };
  const closeWorkspace = (el) => { if (el) el.hidden = true; };

  // POS full-screen (hide the header/back bar while immersive).
  const enterPosFullscreen = () => {
    const el = document.documentElement;
    try { if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen(); } catch { /* unsupported */ }
  };
  const exitFullscreen = () => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
    } catch { /* ignore */ }
  };
  const syncPosFs = () => {
    const fs = !!(document.fullscreenElement || document.webkitFullscreenElement);
    if (fs && !posWorkspace?.hidden) {
      posWorkspace?.classList.add("pos-fs");
    }
    // In a full-screen browser the phone's Back button only leaves full screen, so close the open page with it.
    if (!fs && !hideListFilter() && !codeScanner.close() && !hideCloseShift() && !hideShiftSummary() && !closePosCustomers() && !closePosCheckout() && !closePosItem()) closePosProducts();
  };
  document.addEventListener("fullscreenchange", syncPosFs);
  document.addEventListener("webkitfullscreenchange", syncPosFs);
  const openPos = () => {
    openWorkspace(posWorkspace);
    posWorkspace?.classList.add("pos-fs");
    enterPosFullscreen();
    focusPosSearch();
    refreshPosCatalogue();
    loadPosTickets();
    refreshShift();
  };
  const closePos = () => {
    hideStartShift();
    exitFullscreen();
    posWorkspace?.classList.remove("pos-fs", "pos-picking");
    closeWorkspace(posWorkspace);
    if (new URLSearchParams(window.location.search).get("workspace") === "pos") {
      window.location.href = `${getBasePath()}dashboard`;
    }
  };

  document.querySelector("[data-pos-workspace-close]")?.addEventListener("click", closePos);
  document.querySelector("[data-pos-fs-exit]")?.addEventListener("click", closePos);
  posWorkspace?.addEventListener("click", () => {
    if (!posWorkspace.hidden && posWorkspace.classList.contains("pos-fs")) {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        enterPosFullscreen();
      }
    }
  }, { passive: true });
  document.querySelectorAll("[data-open-invoices-workspace]").forEach((btn) => btn.addEventListener("click", () => { openWorkspace(invoicesWorkspace); loadInvoices(invoicesSearch?.value.trim() || ""); }));
  document.querySelector("[data-invoices-workspace-close]")?.addEventListener("click", () => closeWorkspace(invoicesWorkspace));
  document.querySelectorAll("[data-open-reports-workspace]").forEach((btn) => btn.addEventListener("click", () => { openWorkspace(reportsWorkspace); loadSalesReports(); }));
  document.querySelector("[data-reports-workspace-close]")?.addEventListener("click", () => leaveReport(reportsWorkspace));

  let reportRangeVal = "today";
  document.querySelectorAll("[data-report-range-filters] .filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      const group = btn.closest(".filter-bar");
      group?.querySelectorAll(".filter-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      reportRangeVal = btn.dataset.filterRange || "today";
      loadSalesReports();
    });
  });

  // ---- KPI + list refs ----
  const kpiSalesToday = document.querySelector("[data-kpi-sales-today]");
  const kpiSalesCount = document.querySelector("[data-kpi-sales-count]");
  const kpiInvoicesDue = document.querySelector("[data-kpi-invoices-due]");
  const kpiSalesMonth = document.querySelector("[data-kpi-sales-month]");
  const invoicesCountBadge = document.querySelector("[data-invoices-count-badge]");
  const debtsCountBadge = document.querySelector("[data-debts-count-badge]");
  const invoicesSummaryTotal = document.querySelector("[data-invoices-summary-total]");
  const invoicesSummarySent = document.querySelector("[data-invoices-summary-sent]");
  const invoicesSummaryDue = document.querySelector("[data-invoices-summary-due]");
  const invoicesSummaryPaid = document.querySelector("[data-invoices-summary-paid]");
  const invoicesList = document.querySelector("[data-invoices-list]");
  const invoicesEmpty = document.querySelector("[data-invoices-empty]");
  const invoicesSearch = document.querySelector("[data-invoices-search]");
  const reportTotalSales = document.querySelector("[data-report-total-sales]");
  const reportTxnCount = document.querySelector("[data-report-txn-count]");
  const reportAvgSale = document.querySelector("[data-report-avg-sale]");
  const reportItemsSold = document.querySelector("[data-report-items-sold]");
  const reportList = document.querySelector("[data-report-list]");
  const reportEmpty = document.querySelector("[data-report-empty]");
  const reportTypes = document.querySelector("[data-report-types]");
  // A business without Buying & Selling has no sales screen to go back to.
  let shopOff = false;
  const leaveReport = (workspace) => {
    if (shopOff) location.assign(`${getBasePath()}reports`);
    else closeWorkspace(workspace);
  };
  const reportExportButtons = document.querySelectorAll("[data-report-export]");
  const invoiceStatusFilters = document.querySelectorAll("[data-filter-invoice]");
  const openCreateInvoiceBtns = document.querySelectorAll("[data-open-create-invoice]");

  // ---- Invoice form modal refs ----
  const invoiceFormModal = document.querySelector("[data-invoice-form-modal]");
  const invoiceFormCloseBtn = document.querySelector("[data-invoice-form-close]");
  const invoiceFormTitle = document.querySelector("[data-invoice-form-title]");
  const invoiceForm = document.querySelector("[data-invoice-form]");
  const invoiceFormId = document.querySelector("[data-invoice-form-id]");
  const invoiceFormError = document.querySelector("[data-invoice-form-error]");
  const invoiceFormSubmit = document.querySelector("[data-invoice-form-submit]");
  const invoiceCustomerSelect = document.querySelector("[data-invoice-customer-select]");
  const invoiceCustomerValue = document.querySelector("[data-invoice-customer-value]");
  const invoiceLinesContainer = document.querySelector("[data-invoice-lines-container]");
  const addInvoiceLineBtn = document.querySelector("[data-add-invoice-line]");
  const invoiceDiscountInput = document.querySelector("[data-invoice-discount-input]");
  const invoiceVatRow = document.querySelector("[data-invoice-vat-row]");
  const invoiceVatRateLabel = document.querySelector("[data-invoice-vat-rate]");
  const invoiceCalcSubtotal = document.querySelector("[data-invoice-calc-subtotal]");
  const invoiceCalcTax = document.querySelector("[data-invoice-calc-tax]");
  const invoiceCalcTotal = document.querySelector("[data-invoice-calc-total]");

  // ---- Invoice detail modal refs ----
  const invoiceDetailModal = document.querySelector("[data-invoice-detail-modal]");
  const invoiceDetailCloseBtn = document.querySelector("[data-invoice-detail-close]");
  const invoiceDetailNum = document.querySelector("[data-invoice-detail-num]");
  const invoiceDetailCustomer = document.querySelector("[data-invoice-detail-customer]");
  const invoiceDetailStatusBadge = document.querySelector("[data-invoice-detail-status-badge]");
  const invoiceDetailIssue = document.querySelector("[data-invoice-detail-issue]");
  const invoiceDetailDue = document.querySelector("[data-invoice-detail-due]");
  const invoiceDetailPhone = document.querySelector("[data-invoice-detail-phone]");
  const invoiceDetailEmail = document.querySelector("[data-invoice-detail-email]");
  const invoiceDetailItemsList = document.querySelector("[data-invoice-detail-items-list]");
  const invoiceDetailSubtotal = document.querySelector("[data-invoice-detail-subtotal]");
  const invoiceDetailDiscount = document.querySelector("[data-invoice-detail-discount]");
  const invoiceDetailTax = document.querySelector("[data-invoice-detail-tax]");
  const invoiceDetailTotal = document.querySelector("[data-invoice-detail-total]");
  const invoiceDetailNotesWrap = document.querySelector("[data-invoice-detail-notes-wrap]");
  const invoiceDetailNotes = document.querySelector("[data-invoice-detail-notes]");
  const invoicePaymentsWrap = document.querySelector("[data-invoice-payments-wrap]");
  const invoicePaymentsList = document.querySelector("[data-invoice-payments-list]");
  const invoiceMarkSentBtn = document.querySelector("[data-invoice-mark-sent-btn]");
  const invoiceMarkPaidBtn = document.querySelector("[data-invoice-mark-paid-btn]");
  const invoiceEditBtn = document.querySelector("[data-invoice-edit-btn]");
  const invoiceDownloadPdfBtn = document.querySelector("[data-invoice-download-pdf-btn]");
  const invoiceCancelBtn = document.querySelector("[data-invoice-cancel-btn]");
  const invoiceUncancelBtn = document.querySelector("[data-invoice-uncancel-btn]");
  const invoiceDeleteBtn = document.querySelector("[data-invoice-delete-btn]");
  const invoicePaymentModal = document.querySelector("[data-invoice-payment-modal]");
  const invoicePaymentBalance = document.querySelector("[data-invoice-payment-balance]");
  const invoicePaymentAmount = document.querySelector("[data-invoice-payment-amount]");
  const invoicePaymentAccount = document.querySelector("[data-invoice-payment-account]");
  const invoicePaymentError = document.querySelector("[data-invoice-payment-error]");
  const invoicePaymentCancel = document.querySelector("[data-invoice-payment-cancel]");
  const invoicePaymentSave = document.querySelector("[data-invoice-payment-save]");

  // ---- State ----
  let cachedProducts = [];
  let invVatConfig = { enabled: false, rate: 0 };
  let cachedCustomers = [];
  let cachedAccounts = [];
  let activeInvoiceStatus = "all";
  let currentInvoice = null;

  // ---- Data loads ----
  const loadProducts = async () => {
    try {
      const res = await fetch(`${getBasePath()}api/items.php`);
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.ok) {
        cachedProducts = Array.isArray(data.items) ? data.items : [];
        if (data.vat) invVatConfig = { enabled: !!data.vat.enabled, rate: Number(data.vat.rate) || 0 };
      }
    } catch { /* offline */ }
  };

  const loadCustomers = async () => {
    try {
      const res = await fetch(`${getBasePath()}api/customers.php`);
      if (!res.ok) return;
      const data = await res.json();
      cachedCustomers = Array.isArray(data.customers) ? data.customers : [];
      if (invoiceCustomerSelect) {
        const options = [{ value: "", label: "Walk-in Customer" }].concat(
          cachedCustomers.map((c) => ({ value: String(c.id), label: `${c.full_name}${c.phone ? ` (${c.phone})` : ""}` }))
        );
        setSearchSelectOptions(invoiceCustomerSelect, options, "Walk-in Customer", invoiceCustomerValue?.value || "");
      }
      if (posCustomersPage?.open) renderPosCustomers();
    } catch { /* offline */ }
  };

  const loadInvoicePaymentAccounts = async () => {
    try {
      const res = await fetch(`${getBasePath()}api/accounts.php`);
      const data = await res.json();
      if (!res.ok || !data.ok) return [];
      cachedAccounts = (data.accounts || []).filter((account) => account.status !== "inactive" && ["cash", "mobile", "bank"].includes(account.type));
      return cachedAccounts;
    } catch {
      return cachedAccounts;
    }
  };

  const renderInvoicePaymentAccounts = (accounts = []) => {
    if (!invoicePaymentAccount) return;
    const labels = { cash: "CASH", mobile: "LIPA KWA SIMU", bank: "BANK" };
    const activeAccounts = accounts.filter((account) => account.status !== "inactive");
    invoicePaymentAccount.innerHTML = activeAccounts.length
      ? activeAccounts.map((account) => `<option value="${account.id}">${labels[account.type] || account.type} - ${escH(account.name || "Account")}</option>`).join("")
      : `<option value="">No Cash, Lipa or Bank account found</option>`;
    // A named customer can pay from the money already in their wallet.
    if (currentInvoice?.customer?.id) {
      invoicePaymentAccount.insertAdjacentHTML("beforeend", '<option value="wallet">Customer wallet</option>');
    }
  };

  const invoiceBalanceDue = () => Math.max(0, (Number(currentInvoice?.total_amount || 0) || 0) - (Number(currentInvoice?.amount_paid || 0) || 0));

  const openInvoicePaymentModal = async () => {
    if (!currentInvoice) return;
    const due = invoiceBalanceDue();
    if (invoicePaymentBalance) invoicePaymentBalance.textContent = `Balance: ${formatCurrency(due)}`;
    if (invoicePaymentAmount) {
      invoicePaymentAmount.value = groupAmount(Math.round(due));
      invoicePaymentAmount.focus();
    }
    if (invoicePaymentError) invoicePaymentError.hidden = true;
    renderInvoicePaymentAccounts(cachedAccounts);
    const accounts = await loadInvoicePaymentAccounts();
    renderInvoicePaymentAccounts(accounts);
    if (invoicePaymentModal) invoicePaymentModal.hidden = false;
  };

  // The cards count every kind of business: invoices, counter sales, laundry orders and rent.
  // Shop figures come from sales.php and the rest from dashboard.php; either may be off for this business.
  let shopStats = {};
  let otherStats = {};
  const renderSalesCards = () => {
    const sum = (...values) => values.reduce((total, value) => total + (Number(value) || 0), 0);
    const { today = {}, month = {}, due = {}, alerts = [] } = otherStats;
    const lateRent = alerts.find((alert) => alert.type === "rent_late")?.count;
    if (kpiSalesToday) kpiSalesToday.textContent = formatCurrency(sum(shopStats.sales_today, shopStats.pos_today, today.total));
    if (kpiSalesCount) kpiSalesCount.textContent = String(sum(shopStats.txn_today, shopStats.pos_txn_today, today.count));
    if (kpiInvoicesDue) kpiInvoicesDue.textContent = String(sum(shopStats.overdue, due.count, lateRent));
    if (kpiSalesMonth) kpiSalesMonth.textContent = formatCurrency(sum(shopStats.sales_month, shopStats.pos_month, month.total));
    if (debtsCountBadge) debtsCountBadge.textContent = debtCountLabel(sum(shopStats.pay_later_count, shopStats.invoice_due_count, due.count, otherStats.rent_due_count));
  };
  const loadOtherStats = async () => {
    try {
      const res = await fetch(`${getBasePath()}api/dashboard.php`);
      const data = await res.json();
      if (!data.ok) return;
      otherStats = data;
      renderSalesCards();
    } catch { /* offline */ }
  };

  const applyInvoiceStats = (stats = {}) => {
    shopStats = stats;
    renderSalesCards();
    if (invoicesCountBadge) invoicesCountBadge.textContent = invoiceCountLabel(stats.total || 0);
    if (invoicesSummaryTotal) invoicesSummaryTotal.textContent = String(stats.total || 0);
    if (invoicesSummarySent) invoicesSummarySent.textContent = String(stats.sent || 0);
    if (invoicesSummaryDue) invoicesSummaryDue.textContent = formatCurrency(stats.amount_due || 0);
    if (invoicesSummaryPaid) invoicesSummaryPaid.textContent = String(stats.paid || 0);
  };

  // ---- Advanced filters: an icon in the search box opens a small form ----
  let openFilter = null;
  function hideListFilter() {
    if (!openFilter) return false;
    const dialog = openFilter;
    openFilter = null;
    dialog.close();
    history.back(); // drop the Back step added when it opened
    return true;
  }
  window.addEventListener("popstate", () => {
    const dialog = openFilter;
    openFilter = null;
    dialog?.close();
  });
  // fields: { name, label, type: "choice" | "select" | "dates" | "amounts" | "text", options }. A range is read as name_from and name_to.
  const createListFilter = ({ button, fields, onChange }) => {
    let values = {};
    const dialog = document.createElement("dialog");
    dialog.className = "list-filter";
    const showCount = () => {
      const count = fields.filter((f) => values[f.name] || values[`${f.name}_from`] || values[`${f.name}_to`]).length;
      const badge = button?.querySelector(".filter-count");
      if (badge) { badge.textContent = String(count); badge.hidden = !count; }
      button?.setAttribute("aria-label", count ? salesLabel(`Filters, ${count} on`, `Vichujio, ${count} vimewashwa`) : salesLabel("Filters", "Vichujio"));
    };
    const build = () => {
      const options = (f) => (typeof f.options === "function" ? f.options() : f.options);
      const box = (f, part, label) => `<label class="form-field"><span>${label}</span><input name="${f.name}_${part}" ${f.type === "dates" ? 'type="date"' : 'type="text" inputmode="decimal" autocomplete="off" data-amount'}></label>`;
      dialog.innerHTML = `<form novalidate>
        <header class="list-filter-head"><h2>${salesLabel("Filters", "Vichujio")}</h2>
          <button class="icon-button" type="button" data-filter-close aria-label="${salesLabel("Close", "Funga")}"><svg viewBox="0 0 512 512" aria-hidden="true"><path d="M112 112l288 288M400 112L112 400" /></svg></button></header>
        <div class="list-filter-fields">${fields.map((f) => {
          if (f.type === "text") return `<label class="form-field"><span>${f.label()}</span><input type="text" name="${f.name}" autocomplete="off"></label>`;
          if (f.type === "select") return `<label class="form-field ${f.className || ""}"><span>${f.label()}</span><select name="${f.name}">${options(f).map(([value, text]) => `<option value="${escH(value)}">${escH(text)}</option>`).join("")}</select></label>`;
          if (f.type === "choice") return `<fieldset><legend>${f.label()}</legend><div class="list-filter-choices">${options(f).map(([value, text]) => `<label><input type="radio" name="${f.name}" value="${escH(value)}"><span>${escH(text)}</span></label>`).join("")}</div></fieldset>`;
          return `<fieldset><legend>${f.label()}</legend><div class="list-filter-range">${box(f, "from", salesLabel("From", "Kuanzia"))}${box(f, "to", salesLabel("To", "Hadi"))}</div></fieldset>`;
        }).join("")}</div>
        <footer class="list-filter-actions"><button class="btn btn-outline" type="button" data-filter-clear>${salesLabel("Clear", "Futa")}</button><button class="btn btn-primary" type="submit">${salesLabel("Show results", "Onyesha matokeo")}</button></footer>
      </form>`;
      const form = dialog.querySelector("form");
      form.querySelectorAll("[data-amount]").forEach(attachThousandsFormatting);
      [...form.elements].forEach((el) => {
        if (!el.name) return;
        if (el.type === "radio") el.checked = el.value === (values[el.name] || "");
        else el.value = values[el.name] || "";
      });
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        values = {};
        new FormData(form).forEach((value, name) => { if (String(value).trim()) values[name] = String(value).trim(); });
        // A range typed the wrong way round still works.
        fields.forEach(({ name, type }) => {
          const [from, to] = [values[`${name}_from`], values[`${name}_to`]];
          if (from && to && (type === "amounts" ? num(from) > num(to) : from > to)) { values[`${name}_from`] = to; values[`${name}_to`] = from; }
        });
        hideListFilter();
        showCount();
        onChange();
      });
      dialog.querySelector("[data-filter-clear]").addEventListener("click", () => { hideListFilter(); api.reset(); onChange(); });
      dialog.querySelector("[data-filter-close]").addEventListener("click", hideListFilter);
    };
    dialog.addEventListener("cancel", (event) => { event.preventDefault(); hideListFilter(); });
    dialog.addEventListener("click", (event) => { if (event.target === dialog) hideListFilter(); }); // a tap outside
    document.body.append(dialog);
    button?.addEventListener("click", () => {
      if (openFilter) return;
      build();
      dialog.showModal();
      openFilter = dialog;
      history.pushState({ ...history.state, listFilter: true }, ""); // the phone's Back button closes the filters only
    });
    const api = {
      get: (name) => values[name] || "",
      active: () => Object.keys(values).length > 0,
      reset: () => { values = {}; showCount(); },
      inDates: (name, value) => {
        const [day, from, to] = [String(value || "").slice(0, 10), values[`${name}_from`], values[`${name}_to`]];
        return (!from && !to) || (Boolean(day) && (!from || day >= from) && (!to || day <= to));
      },
      inAmounts: (name, value) => {
        const [from, to] = [values[`${name}_from`], values[`${name}_to`]];
        return (!from || Number(value) >= num(from)) && (!to || Number(value) <= num(to));
      },
    };
    return api;
  };

  let loadedInvoices = [];
  const invoiceFilter = createListFilter({
    button: document.querySelector("[data-invoices-filter]"),
    onChange: () => renderInvoicesList(loadedInvoices),
    fields: [
      { name: "issued", type: "dates", label: () => salesLabel("Issue date", "Tarehe ya kutolewa") },
      { name: "due", type: "dates", label: () => salesLabel("Due date", "Tarehe ya malipo") },
      { name: "total", type: "amounts", label: () => salesLabel("Invoice total", "Jumla ya ankara") },
      { name: "payment", type: "choice", label: () => salesLabel("Payment", "Malipo"), options: () => [["", salesLabel("All", "Zote")], ["none", salesLabel("Nothing paid", "Haijalipwa")], ["part", salesLabel("Part paid", "Imelipwa kiasi")], ["full", salesLabel("Fully paid", "Imelipwa yote")]] },
      { name: "product", type: "text", label: () => salesLabel("Product or service on the invoice", "Bidhaa au huduma kwenye ankara") },
      { name: "sort", type: "select", label: () => salesLabel("Sort by", "Panga kwa"), options: () => [["", salesLabel("Newest first", "Mpya kwanza")], ["old", salesLabel("Oldest first", "Za zamani kwanza")], ["high", salesLabel("Highest amount", "Kiasi kikubwa kwanza")], ["low", salesLabel("Lowest amount", "Kiasi kidogo kwanza")]] },
    ],
  });
  const filterInvoices = (invoices) => {
    const payment = invoiceFilter.get("payment");
    const product = invoiceFilter.get("product").toLowerCase();
    const shown = invoices.filter((inv) => {
      const paid = Number(inv.amount_paid) || 0;
      const state = paid <= 0 ? "none" : paid < Number(inv.total_amount) ? "part" : "full";
      return invoiceFilter.inDates("issued", inv.issue_date) && invoiceFilter.inDates("due", inv.due_date)
        && invoiceFilter.inAmounts("total", inv.total_amount) && (!payment || payment === state)
        && (!product || String(inv.items_summary || "").toLowerCase().includes(product));
    });
    const by = { old: (a, b) => a.id - b.id, high: (a, b) => b.total_amount - a.total_amount, low: (a, b) => a.total_amount - b.total_amount }[invoiceFilter.get("sort")];
    return by ? shown.sort(by) : shown;
  };

  const invoiceStatusText = (status) => {
    const sw = { draft: "Rasimu", sent: "Imetumwa", paid: "Imelipwa", overdue: "Imechelewa", cancelled: "Imeghairiwa", partial: "Imelipwa kiasi" };
    const key = status || "draft";
    return salesLabel(key, sw[key] || key).toUpperCase();
  };

  // One row of a sales list: what and when on the left, the amount on the right. Text must be escaped already.
  const saleRow = ({ open, close, title, badge = "", meta, amount, under = "" }) => `<${open} class="sale-row has-row-chevron">
      <div class="sale-row-main">
        <div class="sale-row-title">${title}${badge ? " " + badge : ""}</div>
        <div class="sale-row-meta">${meta}</div>
      </div>
      <div class="sale-row-side"><strong class="sale-row-amount">${formatCurrency(amount)}</strong>${under}</div>
    </${close}>`;

  const invoicesNone = document.querySelector("[data-invoices-none]");
  const renderInvoicesList = (all = []) => {
    loadedInvoices = all;
    const invoices = filterInvoices(all);
    // "No invoices yet" is only for a list nobody has narrowed down.
    const narrowed = invoiceFilter.active() || activeInvoiceStatus !== "all" || Boolean(invoicesSearch?.value.trim());
    if (invoicesNone) invoicesNone.hidden = invoices.length > 0 || !narrowed;
    if (!invoices.length) {
      invoicesList?.replaceChildren();
      if (invoicesEmpty) invoicesEmpty.hidden = narrowed;
      return;
    }
    if (invoicesEmpty) invoicesEmpty.hidden = true;

    if (!invoicesList) return;
    invoicesList.innerHTML = invoices.map((inv) => {
      const count = Number(inv.items_count) || 0;
      const meta = [formatDate(inv.issue_date), inv.customer_name || salesLabel("Walk-in", "Mteja wa papo hapo"), salesLabel(`${count} item${count === 1 ? "" : "s"}`, `Bidhaa ${count}`)];
      return saleRow({
        open: `button type="button" data-invoice-open="${Number(inv.id)}"`, close: "button",
        title: escH(inv.invoice_number), meta: escH(meta.join(" · ")), amount: inv.total_amount,
        under: `<span class="badge-status ${statusClass(inv.effective_status)}">${escH(invoiceStatusText(inv.effective_status))}</span>`,
      });
    }).join("");
  };
  invoicesList?.addEventListener("click", (event) => {
    const id = event.target.closest("[data-invoice-open]")?.dataset.invoiceOpen;
    if (id) loadSingleInvoiceAndOpen(id);
  });

  const loadInvoices = async (query = "") => {
    try {
      const params = new URLSearchParams();
      if (activeInvoiceStatus !== "all") params.set("status", activeInvoiceStatus);
      if (query) params.set("q", query);
      const res = await fetch(`${getBasePath()}api/sales.php?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !data.ok) return;
      renderInvoicesList(Array.isArray(data.invoices) ? data.invoices : []);
      applyInvoiceStats(data.stats || {});
    } catch { /* offline */ }
  };

  const reportRangeToDates = (range) => {
    const today = new Date();
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const start = new Date(today);
    if (range === "year") {
      start.setMonth(0, 1);
    } else if (range === "month") {
      start.setDate(1);
    } else if (range === "week") {
      start.setDate(today.getDate() - 6);
    }
    return { from: iso(range === "today" ? today : start), to: iso(today) };
  };

  const inDateRange = (dateValue, from, to) => {
    const key = String(dateValue || "").slice(0, 10);
    return key && key >= from && key <= to;
  };

  const renderSalesReportRows = (rows) => {
    if (!reportList) return;
    if (!rows.length) {
      reportList.replaceChildren();
      if (reportEmpty) reportEmpty.hidden = false;
      return;
    }
    if (reportEmpty) reportEmpty.hidden = true;
    reportList.innerHTML = rows.slice(0, 20).map((row) => {
      const dt = new Date(String(row.date || "").replace(" ", "T"));
      // Invoices have a day but no time.
      const when = isNaN(dt.getTime()) ? row.date : String(row.date).length > 10 ? ZipooDates.dateTime(dt) : ZipooDates.day(row.date);
      // Laundry orders and rent open their own screens.
      const [open, close, items] = row.url
        ? [`a href="${getBasePath()}${escH(row.url)}" style="text-decoration:none;color:inherit"`, "a", ""]
        : [`button type="button" data-report-sale-id="${row.id}"`, "button", ` · ${salesLabel(`${row.items} item${row.items === 1 ? "" : "s"}`, `Bidhaa ${row.items}`)}`];
      const type = { POS: salesLabel("POS", "Dukani"), Invoice: salesLabel("Invoice", "Ankara"), Laundry: salesLabel("Laundry", "Dobi"), Rent: salesLabel("Rent", "Kodi") }[row.type] || row.type;
      return `<${open} class="report-list-row has-row-chevron">
        <div class="report-list-info">
          <div class="report-list-title">${escH(row.number)} <span class="badge-stock in-stock">${escH(type)}</span></div>
          <div class="report-list-meta">${escH(row.customer && row.customer !== "Walk-in Customer" ? row.customer : salesLabel("Walk-in Customer", "Mteja wa papo hapo"))} · ${escH(when || "-")}${items}</div>
        </div>
        <strong class="report-list-amount amount-fit" style="--amount-fit-base:0.9rem;">${formatCurrency(row.amount)}</strong>
      </${close}>`;
    }).join("");
    fitAmounts(reportList);
  };

  const loadSalesReports = async () => {
    const { from, to } = reportRangeToDates(reportRangeVal);
    try {
      const posParams = new URLSearchParams({ history: "pos", from, to, all: "1" });
      const [invoiceRes, posRes, otherRes] = await Promise.allSettled([
        fetch(`${getBasePath()}api/sales.php`),
        fetch(`${getBasePath()}api/sales.php?${posParams.toString()}`),
        fetch(`${getBasePath()}api/dashboard.php?report=1&from=${from}&to=${to}`),
      ]);

      shopOff = invoiceRes.status === "fulfilled" && invoiceRes.value.status === 403;
      let reportRows = [];
      if (invoiceRes.status === "fulfilled" && invoiceRes.value.ok) {
        const data = await invoiceRes.value.json();
        reportRows = reportRows.concat((data.invoices || [])
          .filter((inv) => !["cancelled", "draft"].includes(String(inv.status || "").toLowerCase()))
          .filter((inv) => inDateRange(inv.issue_date || inv.created_at, from, to))
          .map((inv) => ({
            type: "Invoice",
            id: inv.id,
            number: inv.invoice_number || `Invoice #${inv.id}`,
            customer: inv.customer_name || "Walk-in Customer",
            amount: Number(inv.total_amount || 0) || 0,
            items: Number(inv.items_count || 0) || 0,
            date: inv.issue_date || inv.created_at || "",
          })));
      }

      if (posRes.status === "fulfilled" && posRes.value.ok) {
        const data = await posRes.value.json();
        reportRows = reportRows.concat((data.sales || [])
          .filter((sale) => String(sale.status || "").toLowerCase() !== "cancelled")
          .map((sale) => ({
            type: "POS",
            id: sale.id,
            number: sale.receipt_number || `POS #${sale.id}`,
            customer: sale.customer_name || "Walk-in Customer",
            amount: Number(sale.total_amount || 0) || 0,
            items: Number(sale.items_count || 0) || 0,
            date: sale.created_at || "",
          })));
      }

      if (otherRes.status === "fulfilled" && otherRes.value.ok) {
        reportRows = reportRows.concat((await otherRes.value.json()).rows || []);
      }

      reportRows.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
      const total = reportRows.reduce((sum, row) => sum + row.amount, 0);
      const count = reportRows.length;
      const items = reportRows.reduce((sum, row) => sum + row.items, 0);
      if (reportTotalSales) reportTotalSales.textContent = formatCurrency(total);
      if (reportTxnCount) reportTxnCount.textContent = String(count);
      if (reportAvgSale) reportAvgSale.textContent = formatCurrency(count ? total / count : 0);
      if (reportItemsSold) reportItemsSold.textContent = Number(items.toFixed(2)).toLocaleString();
      const labels = { POS: salesLabel("Counter sales", "Mauzo ya dukani"), Invoice: salesLabel("Invoices", "Ankara"), Laundry: salesLabel("Laundry", "Dobi"), Rent: salesLabel("Rent", "Kodi") };
      renderBusinessTypes(reportTypes, Object.entries(labels).map(([type, label]) => {
        const rows = reportRows.filter((row) => row.type === type);
        return { label, count: rows.length, total: rows.reduce((sum, row) => sum + row.amount, 0) };
      }).filter((type) => type.count), formatCurrency);
      renderSalesReportRows(reportRows);
      fitAmounts(document);
    } catch {
      reportTypes?.replaceChildren();
      renderSalesReportRows([]);
    }
  };

  reportExportButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const type = button.dataset.reportExport === "pdf" ? "pdf" : "excel";
      const action = type === "pdf" ? "export_report_pdf" : "export_report_excel";
      window.open(`${getBasePath()}api/sales.php?action=${action}&range=${encodeURIComponent(reportRangeVal)}&lang=${getSavedLanguage()}`, "_blank");
    });
  });

  reportList?.addEventListener("click", (event) => {
    const row = event.target.closest("[data-report-sale-id]");
    const id = row?.dataset.reportSaleId;
    if (id) loadSingleInvoiceAndOpen(id);
  });

  // ---- Invoice form: line items ----
  const calculateInvoiceTotals = () => {
    let subtotal = 0; // net subtotal
    let taxableNet = 0;
    const taxRate = invVatConfig.enabled ? invVatConfig.rate : 0;
    invoiceLinesContainer?.querySelectorAll(".po-line-item-row").forEach((row) => {
      const qty = num(row.querySelector('input[name="line_qty"]')?.value);
      const price = num(row.querySelector('input[name="line_price"]')?.value);
      const selectValue = row.querySelector('[name="line_item_id"]');
      const gross = qty * price;
      let taxable = false;
      let inclusive = false;
      if (invVatConfig.enabled) {
        const chosen = cachedProducts.find((p) => String(p.id) === String(selectValue?.value || ""));
        // Known items follow their flags; free-text lines default to taxable, exclusive.
        taxable = !chosen || Number(chosen.vat_applicable ?? 1) === 1;
        inclusive = !!chosen && Number(chosen.tax_inclusive ?? 0) === 1;
      }
      const net = (taxable && inclusive && taxRate > 0) ? gross / (1 + taxRate / 100) : gross;
      subtotal += net;
      if (taxable) taxableNet += net;
      const totSpan = row.querySelector("[data-line-total]");
      if (totSpan) totSpan.textContent = formatCurrency(gross);
    });
    const discount = Math.min(Math.max(0, num(invoiceDiscountInput?.value)), subtotal);
    const discountRatio = subtotal > 0 ? discount / subtotal : 0;
    const taxAmt = (taxableNet * (1 - discountRatio) * taxRate) / 100;
    const total = (subtotal - discount) + taxAmt;
    if (invoiceVatRow) invoiceVatRow.hidden = !invVatConfig.enabled;
    if (invoiceVatRateLabel) invoiceVatRateLabel.textContent = String(taxRate);
    if (invoiceCalcSubtotal) invoiceCalcSubtotal.textContent = formatCurrency(subtotal);
    if (invoiceCalcTax) invoiceCalcTax.textContent = formatCurrency(taxAmt);
    if (invoiceCalcTotal) invoiceCalcTotal.textContent = formatCurrency(total);
  };
  invoiceDiscountInput?.addEventListener("input", calculateInvoiceTotals);

  const addInvoiceLineItem = (preset = null) => {
    if (!invoiceLinesContainer) return;
    const row = document.createElement("div");
    row.className = "po-line-item-row";

    const select = createSearchSelectElement({
      name: "line_item_id",
      placeholder: "Select product...",
      required: true,
      options: cachedProducts.map((p) => ({ value: String(p.id), label: p.name })),
    });
    const selectValue = select.querySelector("[data-search-select-value]");

    const qtyInput = document.createElement("input");
    qtyInput.type = "text";
    qtyInput.inputMode = "numeric";
    qtyInput.name = "line_qty";
    qtyInput.value = preset ? String(preset.quantity) : "1";
    qtyInput.placeholder = "Qty";
    qtyInput.style.textAlign = "right";

    const priceInput = document.createElement("input");
    priceInput.type = "text";
    priceInput.inputMode = "numeric";
    priceInput.name = "line_price";
    priceInput.value = preset ? groupThousands(String(preset.unit_price)) : "";
    attachThousandsFormatting(priceInput);
    priceInput.placeholder = "0";
    priceInput.style.textAlign = "right";

    selectValue?.addEventListener("change", () => {
      const chosen = cachedProducts.find((p) => String(p.id) === String(selectValue.value));
      if (chosen) priceInput.value = groupThousands(String(chosen.selling_price || 0));
      calculateInvoiceTotals();
    });
    qtyInput.addEventListener("input", calculateInvoiceTotals);
    priceInput.addEventListener("input", calculateInvoiceTotals);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "icon-button";
    removeBtn.style.cssText = "padding:4px;color:var(--color-danger);";
    removeBtn.innerHTML = `<svg viewBox="0 0 512 512" aria-hidden="true" style="width:14px;height:14px;stroke:currentColor;stroke-width:48;"><path d="M112 112l288 288M400 112L112 400" /></svg>`;
    removeBtn.addEventListener("click", () => { row.remove(); calculateInvoiceTotals(); });

    // Phones show the product on its own line, with these named boxes and the line total below it.
    const field = (text, input) => {
      const label = document.createElement("label");
      label.className = "invoice-line-field";
      const name = document.createElement("span");
      name.textContent = text;
      label.append(name, input);
      return label;
    };
    const lineTotal = document.createElement("strong");
    lineTotal.className = "invoice-line-total";
    lineTotal.dataset.lineTotal = "";
    removeBtn.setAttribute("aria-label", salesLabel("Remove item", "Ondoa bidhaa"));
    row.append(select, field(salesLabel("Qty", "Idadi"), qtyInput), field(salesLabel("Price", "Bei"), priceInput), lineTotal, removeBtn);
    invoiceLinesContainer.append(row);
    if (preset && preset.item_id) {
      setSSValue(select, String(preset.item_id));
      // Choosing the product fills in its normal price; an invoice being edited keeps the price it was made with.
      priceInput.value = groupThousands(String(preset.unit_price));
    }
    calculateInvoiceTotals();
  };
  addInvoiceLineBtn?.addEventListener("click", () => addInvoiceLineItem());

  // ---- Invoice form: open/close/submit ----
  const openCreateInvoiceModal = () => {
    if (invoiceFormError) invoiceFormError.hidden = true;
    if (invoiceFormTitle) invoiceFormTitle.textContent = "New Invoice";
    if (invoiceFormId) invoiceFormId.value = "";
    invoiceForm?.reset();
    if (invoiceForm) invoiceForm.elements["issue_date"].value = new Date().toISOString().split("T")[0];
    setSSValue(invoiceCustomerSelect, "");
    if (invoiceLinesContainer) invoiceLinesContainer.replaceChildren();
    addInvoiceLineItem();
    calculateInvoiceTotals();
    if (invoiceFormModal) invoiceFormModal.hidden = false;
  };

  const openEditInvoiceModal = (inv) => {
    if (!inv) return;
    if (invoiceFormError) invoiceFormError.hidden = true;
    if (invoiceFormTitle) invoiceFormTitle.textContent = `Edit ${inv.invoice_number}`;
    if (invoiceFormId) invoiceFormId.value = String(inv.id);
    invoiceForm?.reset();
    if (invoiceForm) {
      invoiceForm.elements["issue_date"].value = inv.issue_date || new Date().toISOString().split("T")[0];
      invoiceForm.elements["due_date"].value = inv.due_date || "";
      invoiceForm.elements["discount"].value = inv.discount || 0;
      invoiceForm.elements["notes"].value = inv.notes || "";
    }
    setSSValue(invoiceCustomerSelect, inv.customer_id ? String(inv.customer_id) : "");
    if (invoiceLinesContainer) invoiceLinesContainer.replaceChildren();
    (inv.items || []).forEach((it) => addInvoiceLineItem(it));
    if (!(inv.items || []).length) addInvoiceLineItem();
    calculateInvoiceTotals();
    if (invoiceDetailModal) invoiceDetailModal.hidden = true;
    if (invoiceFormModal) invoiceFormModal.hidden = false;
  };

  const closeInvoiceFormModal = () => { if (invoiceFormModal) invoiceFormModal.hidden = true; };
  openCreateInvoiceBtns.forEach((btn) => btn.addEventListener("click", openCreateInvoiceModal));
  invoiceFormCloseBtn?.addEventListener("click", closeInvoiceFormModal);

  invoiceForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (invoiceFormError) invoiceFormError.hidden = true;
    if (invoiceFormSubmit) invoiceFormSubmit.disabled = true;
    try {
      const isEditing = Boolean(invoiceFormId?.value);
      const items = [];
      invoiceLinesContainer?.querySelectorAll(".po-line-item-row").forEach((row) => {
        const itemId = parseInt(row.querySelector('[name="line_item_id"]')?.value || "0", 10);
        const qty = num(row.querySelector('input[name="line_qty"]')?.value);
        const price = num(row.querySelector('input[name="line_price"]')?.value);
        if (itemId > 0 && qty > 0) items.push({ item_id: itemId, quantity: qty, unit_price: price });
      });
      if (!items.length) throw new Error("Please add at least one product with a quantity.");

      const formData = new FormData(invoiceForm);
      formData.set("action", isEditing ? "update_invoice" : "create_invoice");
      formData.set("items", JSON.stringify(items));

      const res = await fetch(`${getBasePath()}api/sales.php`, { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Failed to save invoice.");

      closeInvoiceFormModal();
      await loadInvoices(invoicesSearch?.value.trim() || "");
      if (data.invoice_id) await loadSingleInvoiceAndOpen(data.invoice_id);
      await showAppModal("Invoice Saved", data.message || "Invoice saved successfully.");
    } catch (err) {
      if (invoiceFormError) {
        invoiceFormError.textContent = err.message || "Failed to save invoice.";
        invoiceFormError.hidden = false;
      }
    } finally {
      if (invoiceFormSubmit) invoiceFormSubmit.disabled = false;
    }
  });

  // ---- Invoice detail ----
  const renderInvoiceDetail = (inv) => {
    currentInvoice = inv;
    const eff = inv.effective_status || inv.status;
    if (invoiceDetailNum) invoiceDetailNum.textContent = inv.invoice_number;
    if (invoiceDetailCustomer) invoiceDetailCustomer.textContent = inv.customer_name || "Walk-in Customer";
    if (invoiceDetailStatusBadge) {
      invoiceDetailStatusBadge.className = `badge-status ${statusClass(eff)}`;
      invoiceDetailStatusBadge.textContent = invoiceStatusText(eff);
    }
    if (invoiceDetailIssue) invoiceDetailIssue.textContent = formatDate(inv.issue_date);
    if (invoiceDetailDue) invoiceDetailDue.textContent = inv.due_date ? formatDate(inv.due_date) : "-";
    if (invoiceDetailPhone) invoiceDetailPhone.textContent = inv.customer?.phone || "-";
    if (invoiceDetailEmail) invoiceDetailEmail.textContent = inv.customer?.email || "-";
    if (invoiceDetailSubtotal) invoiceDetailSubtotal.textContent = formatCurrency(inv.subtotal);
    if (invoiceDetailDiscount) invoiceDetailDiscount.textContent = formatCurrency(inv.discount);
    if (invoiceDetailTax) invoiceDetailTax.textContent = `${formatCurrency(inv.tax_amount)} (${inv.tax_rate || 0}%)`;
    if (invoiceDetailTotal) invoiceDetailTotal.textContent = formatCurrency(inv.total_amount);

    if (invoiceDetailItemsList) {
      invoiceDetailItemsList.innerHTML = (inv.items || []).map((it, idx) => `
        <div style="padding:10px 14px;border-bottom:1px solid var(--color-line);display:flex;justify-content:space-between;align-items:center;gap:12px;">
          <div style="min-width:0;"><strong style="color:var(--color-navy);font-size:0.9rem;">${idx + 1}. ${escH(it.item_name)}</strong>
            <div style="font-size:0.78rem;color:var(--color-muted);margin-top:2px;">${it.quantity} @ ${formatCurrency(it.unit_price)}</div></div>
          <strong style="font-size:0.9rem;color:var(--color-navy);white-space:nowrap;">${formatCurrency(it.line_total)}</strong>
        </div>`).join("");
    }

    if (invoiceDetailNotesWrap && invoiceDetailNotes) {
      if (inv.notes) { invoiceDetailNotes.textContent = inv.notes; invoiceDetailNotesWrap.hidden = false; }
      else { invoiceDetailNotesWrap.hidden = true; }
    }
    if (invoicePaymentsWrap && invoicePaymentsList) {
      const payments = Array.isArray(inv.payments) ? inv.payments : [];
      invoicePaymentsWrap.hidden = !payments.length;
      invoicePaymentsList.innerHTML = payments.map((payment) => {
        const accountType = String(payment.account_type || "").toUpperCase();
        const account = [accountType, payment.account_name].filter(Boolean).join(" - ") || "Account";
        return `
          <div style="display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; padding: 11px 14px; border-bottom: 1px solid var(--color-line);">
            <div style="min-width: 0;">
              <div style="font-size: 0.85rem; font-weight: 800; color: var(--color-navy);">${escH(account)}</div>
              <div style="font-size: 0.78rem; color: var(--color-muted); margin-top: 2px;">${formatDate(payment.created_at)}</div>
            </div>
            <strong style="font-size: 0.88rem; color: var(--color-navy); white-space: nowrap;">${formatCurrency(payment.amount || 0)}</strong>
          </div>
        `;
      }).join("");
    }

    const isCancelled = inv.status === "cancelled";
    const isPaid = inv.status === "paid";
    if (invoiceMarkSentBtn) invoiceMarkSentBtn.hidden = isCancelled || isPaid || inv.status === "sent";
    if (invoiceMarkPaidBtn) invoiceMarkPaidBtn.hidden = isCancelled || isPaid;
    if (invoiceEditBtn) invoiceEditBtn.hidden = isCancelled || isPaid;
    if (invoiceCancelBtn) invoiceCancelBtn.hidden = isCancelled || isPaid;
    if (invoiceUncancelBtn) invoiceUncancelBtn.hidden = !isCancelled;

    if (invoiceDetailModal) invoiceDetailModal.hidden = false;
  };

  const loadSingleInvoiceAndOpen = async (id) => {
    try {
      const res = await fetch(`${getBasePath()}api/sales.php?id=${encodeURIComponent(id)}`);
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Failed to load invoice.");
      renderInvoiceDetail(data.invoice);
    } catch (err) {
      await showAppModal("Error", err.message || "Could not load invoice.");
    }
  };

  invoiceDetailCloseBtn?.addEventListener("click", () => { if (invoiceDetailModal) invoiceDetailModal.hidden = true; currentInvoice = null; });
  invoiceEditBtn?.addEventListener("click", () => openEditInvoiceModal(currentInvoice));
  invoiceDownloadPdfBtn?.addEventListener("click", () => {
    if (!currentInvoice) return;
    window.open(`${getBasePath()}api/sales.php?action=pdf&id=${currentInvoice.id}`, "_blank");
  });

  const postInvoiceAction = async (body, successTitle, successMsg, reopen = true) => {
    try {
      const formData = new FormData();
      Object.entries(body).forEach(([k, v]) => formData.set(k, String(v)));
      const res = await fetch(`${getBasePath()}api/sales.php`, { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Action failed.");
      await loadInvoices(invoicesSearch?.value.trim() || "");
      if (reopen && currentInvoice) await loadSingleInvoiceAndOpen(currentInvoice.id);
      await showAppModal(successTitle, successMsg || data.message);
      return true;
    } catch (err) {
      await showAppModal("Error", err.message || "Action failed.");
      return false;
    }
  };

  invoiceMarkSentBtn?.addEventListener("click", () => {
    if (!currentInvoice) return;
    postInvoiceAction({ action: "update_status", invoice_id: currentInvoice.id, status: "sent" }, "Invoice Sent", "Invoice marked as sent.");
  });
  invoiceMarkPaidBtn?.addEventListener("click", async () => {
    if (!currentInvoice) return;
    openInvoicePaymentModal();
  });
  invoicePaymentCancel?.addEventListener("click", () => { if (invoicePaymentModal) invoicePaymentModal.hidden = true; });
  invoicePaymentAmount?.addEventListener("input", () => {
    invoicePaymentAmount.value = groupAmount(invoicePaymentAmount.value);
  });
  invoicePaymentSave?.addEventListener("click", async () => {
    if (!currentInvoice) return;
    if (invoicePaymentError) invoicePaymentError.hidden = true;
    const amount = num(invoicePaymentAmount?.value);
    const due = invoiceBalanceDue();
    const accountId = invoicePaymentAccount?.value || "";
    if (amount <= 0) {
      if (invoicePaymentError) { invoicePaymentError.textContent = "Enter a payment amount."; invoicePaymentError.hidden = false; }
      return;
    }
    if (amount > due) {
      if (invoicePaymentError) { invoicePaymentError.textContent = `Amount cannot exceed ${formatCurrency(due)}.`; invoicePaymentError.hidden = false; }
      return;
    }
    if (!accountId) {
      if (invoicePaymentError) { invoicePaymentError.textContent = "Choose where the payment goes."; invoicePaymentError.hidden = false; }
      return;
    }
    invoicePaymentSave.disabled = true;
    try {
      const saved = await postInvoiceAction({
        action: "update_status",
        invoice_id: currentInvoice.id,
        status: "paid",
        amount_paid: amount,
        account_id: accountId,
      }, amount >= due ? "Invoice Paid" : "Payment Saved", amount >= due ? "Invoice marked as paid." : "Installment payment recorded.");
      if (saved && invoicePaymentModal) invoicePaymentModal.hidden = true;
    } finally {
      invoicePaymentSave.disabled = false;
    }
  });
  invoiceCancelBtn?.addEventListener("click", async () => {
    if (!currentInvoice) return;
    const ok = await showConfirmModal({ title: "Cancel Invoice", message: `Cancel invoice ${currentInvoice.invoice_number}?`, confirmLabel: "Cancel Invoice", cancelLabel: "Keep", danger: true });
    if (!ok) return;
    postInvoiceAction({ action: "cancel_invoice", invoice_id: currentInvoice.id }, "Invoice Cancelled", "Invoice has been cancelled.");
  });
  invoiceUncancelBtn?.addEventListener("click", async () => {
    if (!currentInvoice) return;
    const ok = await showConfirmModal({ title: "Reactivate Invoice", message: `Reactivate ${currentInvoice.invoice_number}? It returns to Draft.`, confirmLabel: "Reactivate", cancelLabel: "Keep Cancelled" });
    if (!ok) return;
    postInvoiceAction({ action: "uncancel_invoice", invoice_id: currentInvoice.id }, "Invoice Reactivated", "Invoice is back to Draft.");
  });
  invoiceDeleteBtn?.addEventListener("click", async () => {
    if (!currentInvoice) return;
    const ok = await showConfirmModal({ title: "Delete Invoice", message: `Permanently delete ${currentInvoice.invoice_number}? This cannot be undone.`, confirmLabel: "Delete", cancelLabel: "Cancel", danger: true });
    if (!ok) return;
    const id = currentInvoice.id;
    try {
      const formData = new FormData();
      formData.set("action", "delete_invoice");
      formData.set("invoice_id", String(id));
      const res = await fetch(`${getBasePath()}api/sales.php`, { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Failed to delete invoice.");
      if (invoiceDetailModal) invoiceDetailModal.hidden = true;
      currentInvoice = null;
      await loadInvoices(invoicesSearch?.value.trim() || "");
      await showAppModal("Invoice Deleted", "The invoice was removed.");
    } catch (err) {
      await showAppModal("Error", err.message || "Could not delete invoice.");
    }
  });

  // ---- Filters & search ----
  invoiceStatusFilters.forEach((btn) => {
    btn.addEventListener("click", () => {
      invoiceStatusFilters.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeInvoiceStatus = btn.dataset.filterInvoice || "all";
      loadInvoices(invoicesSearch?.value.trim() || "");
    });
  });
  let invoiceSearchTimeout;
  invoicesSearch?.addEventListener("input", (e) => {
    clearTimeout(invoiceSearchTimeout);
    invoiceSearchTimeout = setTimeout(() => loadInvoices(e.target.value.trim()), 250);
  });

  // =========================================================
  //  Point of Sale
  // =========================================================
  const posCustomerNameEl = document.querySelector("[data-pos-customer-name]");
  const posChangeCustomerBtn = document.querySelector("[data-pos-change-customer]");
  const posSearch = document.querySelector("[data-pos-search]");
  const posCartWrap = document.querySelector("[data-pos-cart-wrap]");
  const posCartBody = document.querySelector("[data-pos-cart-body]");
  const posCartEmpty = document.querySelector("[data-pos-cart-empty]");
  const posCategoryFilters = document.querySelector("[data-pos-category-filters]");
  const posProductList = document.querySelector("[data-pos-product-list]");
  const posProductEmpty = document.querySelector("[data-pos-product-empty]");
  const posTotalEl = document.querySelector("[data-pos-total]");
  const posClearBtn = document.querySelector("[data-pos-clear]");
  const posCheckoutBtn = document.querySelector("[data-pos-checkout]");
  const posPickerDone = document.querySelector("[data-pos-picker-done]");

  // Select Customer page
  const posCustomersPage = document.querySelector("[data-pos-customers]");
  const posCustomersSearch = document.querySelector("[data-pos-customers-search]");
  const posCustomersList = document.querySelector("[data-pos-customers-list]");
  const posCustomersEmpty = document.querySelector("[data-pos-customers-empty]");
  const posCustomersTitle = document.querySelector("[data-pos-customers-title]");
  const posCustomerForm = document.querySelector("[data-pos-customer-form]");
  const posCustomerError = document.querySelector("[data-pos-customer-error]");
  const posCustomerSave = document.querySelector("[data-pos-customer-save]");

  // Checkout modal
  const posCheckoutModal = document.querySelector("[data-pos-checkout-modal]");
  const posCheckoutCloseBtn = document.querySelector("[data-pos-checkout-close]");
  const posCheckoutCustomer = document.querySelector("[data-pos-checkout-customer]");
  const posCheckoutSubtotal = document.querySelector("[data-pos-checkout-subtotal]");
  const posCheckoutVatRow = document.querySelector("[data-pos-checkout-vat-row]");
  const posCheckoutVatRate = document.querySelector("[data-pos-checkout-vat-rate]");
  const posCheckoutVat = document.querySelector("[data-pos-checkout-vat]");
  const posCheckoutTotal = document.querySelector("[data-pos-checkout-total]");
  const posPaymentMethods = document.querySelector("[data-pos-payment-methods]");
  const posAmountPaid = document.querySelector("[data-pos-amount-paid]");
  const posChangeDue = document.querySelector("[data-pos-change-due]");
  const posCheckoutError = document.querySelector("[data-pos-checkout-error]");
  const posCompleteSaleBtn = document.querySelector("[data-pos-complete-sale]");

  // Receipt modal
  const posReceiptModal = document.querySelector("[data-pos-receipt-modal]");
  const posReceiptNumber = document.querySelector("[data-pos-receipt-number]");
  const posReceiptTotal = document.querySelector("[data-pos-receipt-total]");
  const posReceiptPaid = document.querySelector("[data-pos-receipt-paid]");
  const posReceiptChange = document.querySelector("[data-pos-receipt-change]");
  const posReceiptPrintBtn = document.querySelector("[data-pos-receipt-print]");
  const posNewSaleBtn = document.querySelector("[data-pos-new-sale]");

  let posCart = [];
  let posCustomer = { id: 0, name: "Walk-in Customer" };
  let posCategory = "all";
  let posPayment = "cash";
  let lastSale = null;

  const posTotals = () => {
    let subtotal = 0; // net subtotal
    let taxableNet = 0;
    const rate = invVatConfig.enabled ? invVatConfig.rate : 0;
    posCart.forEach((l) => {
      const gross = l.price * l.qty;
      const taxable = invVatConfig.enabled && Number(l.vat_applicable) === 1;
      const net = (taxable && Number(l.tax_inclusive) === 1 && rate > 0) ? gross / (1 + rate / 100) : gross;
      subtotal += net;
      if (taxable) taxableNet += net;
    });
    const tax = (taxableNet * rate) / 100;
    return { subtotal, tax, rate, total: subtotal + tax };
  };

  const buildPosCartRow = (line) => {
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.innerHTML = `<div class="pos-cart-item-name">${line.name}</div>`;

    const priceTd = document.createElement("td");
    priceTd.style.textAlign = "right";
    priceTd.textContent = formatAmount(line.price);

    const qtyTd = document.createElement("td");
    qtyTd.style.textAlign = "center";
    const qtyVal = document.createElement("span");
    qtyVal.className = "pos-qty-value";
    qtyVal.textContent = String(line.qty);
    qtyTd.append(qtyVal);

    const actTd = document.createElement("td");
    actTd.style.textAlign = "center";
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "pos-cart-remove";
    removeBtn.setAttribute("aria-label", "Remove");
    removeBtn.innerHTML = `<svg viewBox="0 0 512 512"><path d="M112 112l20 320c.95 18.49 14.4 32 32 32h184c17.67 0 30.87-13.51 32-32l20-320"/><path d="M80 112h352M192 112V72h128v40M256 176v224M184 176l8 224M328 176l-8 224"/></svg>`;
    removeBtn.addEventListener("click", () => removeFromPosCart(line.id));
    actTd.append(removeBtn);

    tr.append(nameTd, priceTd, qtyTd, actTd);
    return tr;
  };

  // On the product page, tick what is already in the sale and show how many.
  const markPosProducts = () => {
    posProductList?.querySelectorAll("[data-product-id]").forEach((item) => {
      const qty = posCart.find((line) => String(line.id) === item.dataset.productId)?.qty || 0;
      item.classList.toggle("is-picked", qty > 0);
      item.querySelector(".pos-product-row").setAttribute("aria-pressed", String(qty > 0));
      item.querySelector(".pos-product-price").dataset.qty = qty > 1 ? ` × ${qty}` : "";
    });
  };

  const renderPosCart = () => {
    markPosProducts();
    const has = posCart.length > 0;
    if (posCartWrap) posCartWrap.hidden = !has;
    if (posCartEmpty) posCartEmpty.hidden = has;
    if (posCartBody) posCartBody.replaceChildren(...posCart.map(buildPosCartRow));
    const { total } = posTotals();
    if (posTotalEl) posTotalEl.textContent = formatCurrency(total);
    if (posCheckoutBtn) posCheckoutBtn.disabled = !has || !currentShift;
    if (posClearBtn) posClearBtn.disabled = !has;
    if (posPickerDone) {
      const count = posCart.reduce((sum, line) => sum + line.qty, 0);
      posPickerDone.textContent = salesLabel("Done", "Maliza") + (count ? ` (${count})` : "");
    }
    if (typeof persistActiveTicket === "function") persistActiveTicket();
  };

  const addToPosCart = (product) => {
    const stock = Number(product.current_stock) || 0;
    const isProduct = product.type !== "service";
    const existing = posCart.find((l) => l.id === product.id);
    if (existing) {
      changePosQty(product.id, existing.qty + 1);
      return;
    }
    if (isProduct && stock <= 0) {
      showAppModal("Out of stock", `"${product.name}" has no stock available.`);
      return;
    }
    posCart.push({
      id: product.id,
      name: product.name,
      unit: product.unit || "pcs",
      price: Number(product.selling_price) || 0,
      qty: 1,
      vat_applicable: Number(product.vat_applicable ?? 1),
      tax_inclusive: Number(product.tax_inclusive ?? 0),
      type: product.type,
      stock,
    });
    renderPosCart();
  };

  const changePosQty = (id, newQty) => {
    const line = posCart.find((l) => l.id === id);
    if (!line) return;
    if (newQty <= 0) {
      removeFromPosCart(id);
      return;
    }
    if (line.type !== "service" && newQty > line.stock) {
      showAppModal("Not enough stock", `Only ${line.stock} ${line.unit} of "${line.name}" available.`);
      newQty = line.stock;
    }
    line.qty = newQty;
    renderPosCart();
  };

  const removeFromPosCart = (id) => {
    posCart = posCart.filter((l) => l.id !== id);
    renderPosCart();
  };

  const clearPosCart = () => {
    posCart = [];
    renderPosCart();
  };

  // ===================== Held sales (tickets) + Shift + Sales history =====================
  const escH = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const posTicketsBar = document.querySelector("[data-pos-tickets]");
  const posShiftStrip = document.querySelector("[data-pos-shift-strip]");
  const posCloseShiftButtons = document.querySelectorAll("[data-pos-close-shift]");
  const POS_TICKETS_KEY = () => `zipoo.pos.tickets.${getStoredBusinessState().selectedBusiness?.id || 0}`;
  let posTickets = [];
  let activeTicketId = null;
  let posTicketSeq = 0;
  let currentShift = null;
  let shiftChecked = false; // true once the server has said whether a shift is open
  let shiftAccounts = [];

  const activeTicket = () => posTickets.find((t) => t.id === activeTicketId) || null;
  const savePosTickets = () => {
    try { localStorage.setItem(POS_TICKETS_KEY(), JSON.stringify({ tickets: posTickets, activeId: activeTicketId, seq: posTicketSeq })); } catch { /* ignore */ }
  };
  const renderTicketsBar = () => {
    if (!posTicketsBar) return;
    const chips = posTickets.map((t) => {
      const count = (t.cart || []).reduce((s, l) => s + (Number(l.qty) || 0), 0);
      const active = t.id === activeTicketId;
      return `<button type="button" class="pos-ticket${active ? " active" : ""}" data-ticket="${t.id}">
        <span class="pos-ticket-label">${escH(t.label)}</span>
        <span class="pos-ticket-meta">${count} item${count !== 1 ? "s" : ""}</span>
        <span class="pos-ticket-x" data-ticket-del="${t.id}" aria-label="Remove">${svgMarkup("close", { size: 11 })}</span>
      </button>`;
    }).join("");
    posTicketsBar.innerHTML = chips + `<button type="button" class="pos-ticket pos-ticket-new" data-ticket-new aria-label="New sale" title="New sale">+<span>New sale</span></button>`;
  };
  const persistActiveTicket = () => {
    const t = activeTicket();
    if (t) { t.cart = posCart; t.customer = { ...posCustomer }; t.payment = posPayment; }
    savePosTickets();
    renderTicketsBar();
  };
  const loadTicketIntoState = (t) => {
    posCart = Array.isArray(t.cart) ? t.cart : [];
    posCustomer = (t.customer && t.customer.id) ? { ...t.customer } : { id: 0, name: "Walk-in Customer" };
    posPayment = t.payment || "cash";
    if (posCustomerNameEl) posCustomerNameEl.textContent = posCustomer.name;
    posPaymentMethods?.querySelectorAll("[data-pos-payment]").forEach((b) => b.classList.toggle("active", (b.dataset.posPayment || "cash") === posPayment));
    renderPosCart();
  };
  const newPosTicket = (makeActive = true) => {
    posTicketSeq += 1;
    const t = { id: `t${Date.now()}${Math.floor(Math.random() * 1000)}`, label: `Sale ${posTicketSeq}`, cart: [], customer: { id: 0, name: "Walk-in Customer" }, payment: "cash", createdAt: Date.now() };
    posTickets.push(t);
    if (makeActive) { activeTicketId = t.id; loadTicketIntoState(t); }
    savePosTickets();
    renderTicketsBar();
    return t;
  };
  const switchPosTicket = (id) => {
    if (id === activeTicketId) return;
    persistActiveTicket();
    const t = posTickets.find((x) => x.id === id);
    if (!t) return;
    activeTicketId = id;
    loadTicketIntoState(t);
    savePosTickets();
    renderTicketsBar();
  };
  const deletePosTicket = async (id) => {
    const t = posTickets.find((x) => x.id === id);
    if (!t) return;
    if ((t.cart || []).length) {
      const ok = await showConfirmModal({ title: "Remove sale", message: `Discard "${t.label}" with ${t.cart.length} item(s)? This held sale will be deleted.`, confirmLabel: "Remove", danger: true });
      if (!ok) return;
    }
    posTickets = posTickets.filter((x) => x.id !== id);
    if (activeTicketId === id) {
      if (!posTickets.length) { newPosTicket(true); return; }
      activeTicketId = posTickets[0].id;
      loadTicketIntoState(posTickets[0]);
    }
    savePosTickets();
    renderTicketsBar();
  };
  const dropActiveTicketAfterSale = () => {
    posTickets = posTickets.filter((x) => x.id !== activeTicketId);
    if (!posTickets.length) { newPosTicket(true); return; }
    activeTicketId = posTickets[0].id;
    loadTicketIntoState(posTickets[0]);
    savePosTickets();
    renderTicketsBar();
  };
  const loadPosTickets = () => {
    try {
      const raw = localStorage.getItem(POS_TICKETS_KEY());
      if (raw) { const d = JSON.parse(raw); posTickets = Array.isArray(d.tickets) ? d.tickets : []; activeTicketId = d.activeId || null; posTicketSeq = Number(d.seq) || posTickets.length; }
    } catch { /* ignore */ }
    if (!posTickets.length) { newPosTicket(true); return; }
    if (!posTickets.find((t) => t.id === activeTicketId)) activeTicketId = posTickets[0].id;
    loadTicketIntoState(activeTicket());
    renderTicketsBar();
  };
  posTicketsBar?.addEventListener("click", (e) => {
    const delId = e.target.closest("[data-ticket-del]")?.dataset.ticketDel;
    if (delId) { deletePosTicket(delId); return; }
    if (e.target.closest("[data-ticket-new]")) { newPosTicket(true); return; }
    const id = e.target.closest("[data-ticket]")?.dataset.ticket;
    if (id) switchPosTicket(id);
  });

  // ---- Shift (till) ----
  const startShiftModal = document.querySelector("[data-start-shift-modal]");
  const startShiftAmount = document.querySelector("[data-start-shift-amount]");
  const startShiftError = document.querySelector("[data-start-shift-error]");
  const closeShiftModal = document.querySelector("[data-close-shift-modal]");
  const closeShiftAmount = document.querySelector("[data-close-shift-amount]");
  const closeShiftAccounts = document.querySelector("[data-close-shift-accounts]");
  const csOpening = document.querySelector("[data-cs-opening]");
  const csCashSales = document.querySelector("[data-cs-cashsales]");
  const csExpected = document.querySelector("[data-cs-expected]");
  const csVariance = document.querySelector("[data-cs-variance]");
  const closeShiftError = document.querySelector("[data-close-shift-error]");
  const shiftStatusBadge = document.querySelector("[data-shift-status-badge]");
  const shiftWsStatus = document.querySelector("[data-shift-ws-status]");
  attachThousandsFormatting(startShiftAmount);
  attachThousandsFormatting(closeShiftAmount);

  const shiftStripHtml = () => {
    if (currentShift) {
      const opened = new Date(String(currentShift.opened_at).replace(" ", "T"));
      const t = isNaN(opened.getTime()) ? "" : opened.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
      return `<div class="pos-shift-open">
        <span><strong>Shift open</strong>${t ? " · since " + t : ""} · cash sales ${formatCurrency(currentShift.cash_sales || 0)}</span>
        <button type="button" class="btn btn-danger-outline btn-sm" data-close-shift-open>Close Shift</button>
      </div>`;
    }
    return `<div class="pos-shift-closed">
      <span>No open shift — start one to begin.</span>
      <button type="button" class="btn btn-primary btn-sm" data-start-shift-open>Start Shift</button>
    </div>`;
  };
  const renderShiftUI = () => {
    // While selling, only a missing shift needs attention. An open one just gets a small Close Shift button.
    posCloseShiftButtons.forEach((button) => { button.hidden = !currentShift; });
    if (posShiftStrip) posShiftStrip.innerHTML = currentShift ? "" : shiftStripHtml();
    if (shiftWsStatus) shiftWsStatus.innerHTML = shiftStripHtml();
    if (shiftStatusBadge) shiftStatusBadge.textContent = currentShift ? "Open" : "Closed";
    renderPosCart();
    if (currentShift) hideStartShift();
    else if (shiftChecked && posWorkspace && !posWorkspace.hidden && startShiftModal?.hidden) openStartShift(); // no selling without a shift
  };
  const refreshShift = async () => {
    try {
      const res = await fetch(`${getBasePath()}api/shifts.php?action=current`);
      const d = await res.json();
      if (res.ok && d.ok) { currentShift = d.shift; shiftAccounts = d.accounts || []; shiftChecked = true; }
    } catch { /* offline */ }
    renderShiftUI();
  };
  const openStartShift = () => {
    if (startShiftModal) startShiftModal.hidden = false;
    if (startShiftError) startShiftError.hidden = true;
    if (posWorkspace) posWorkspace.inert = true; // the POS behind it can't be reached with the keyboard either
    if (startShiftAmount) {
      startShiftAmount.value = "";
      // After closing a shift its summary is still in front.
      if (!shiftSummaryModal || shiftSummaryModal.hidden) startShiftAmount.focus();
    }
  };
  function hideStartShift() {
    if (startShiftModal) startShiftModal.hidden = true;
    if (posWorkspace) posWorkspace.inert = false;
  }
  const openCloseShift = async () => {
    await refreshShift();
    if (!currentShift) { await showAppModal("Shift", "There is no open shift to close."); return; }
    if (closeShiftError) closeShiftError.hidden = true;
    if (closeShiftAccounts) closeShiftAccounts.innerHTML = shiftAccounts.map((a) => `<div style="display:flex;justify-content:space-between;font-size:0.85rem;margin-bottom:3px;"><span style="color:var(--color-muted);">${escH(a.name)}</span><strong>${formatCurrency(a.balance)}</strong></div>`).join("") || `<div style="font-size:0.82rem;color:var(--color-muted);">No accounts.</div>`;
    if (csOpening) csOpening.textContent = formatCurrency(currentShift.opening_balance || 0);
    if (csCashSales) csCashSales.textContent = formatCurrency(currentShift.cash_sales || 0);
    const csWallet = document.querySelector("[data-cs-wallet-cash]");
    if (csWallet) csWallet.textContent = formatCurrency(currentShift.wallet_cash || 0);
    if (csExpected) csExpected.textContent = formatCurrency(currentShift.expected_cash || 0);
    if (closeShiftAmount) closeShiftAmount.value = "";
    if (csVariance) csVariance.textContent = formatCurrency(0 - (currentShift.expected_cash || 0));
    if (!closeShiftModal?.hidden) return;
    closeShiftModal.hidden = false;
    history.pushState({ closeShift: true }, ""); // the phone's Back button closes this page
    if (posOnPc()) closeShiftAmount?.focus();
  };
  function hideCloseShift() {
    if (!closeShiftModal || closeShiftModal.hidden) return false;
    closeShiftModal.hidden = true;
    history.back(); // drop the Back step added when it opened
    return true;
  }
  window.addEventListener("popstate", () => { if (closeShiftModal) closeShiftModal.hidden = true; });
  closeShiftAmount?.addEventListener("input", () => {
    const counted = num(closeShiftAmount.value);
    const v = counted - (currentShift?.expected_cash || 0);
    if (csVariance) { csVariance.textContent = formatCurrency(v); csVariance.style.color = v === 0 ? "var(--color-navy)" : (v < 0 ? "#dc2626" : "#16a34a"); }
  });
  document.querySelector("[data-start-shift-cancel]")?.addEventListener("click", () => {
    // Without a shift the only way out of this page is to leave the POS.
    if (posWorkspace && !posWorkspace.hidden) closePos();
    else hideStartShift();
  });
  document.querySelector("[data-close-shift-cancel]")?.addEventListener("click", hideCloseShift);
  const startShiftConfirm = document.querySelector("[data-start-shift-confirm]");
  startShiftAmount?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.repeat) { event.preventDefault(); startShiftConfirm?.click(); }
  });
  startShiftConfirm?.addEventListener("click", async () => {
    if (startShiftError) startShiftError.hidden = true;
    // Cash left out here would show as extra money when the shift closes.
    if (!/\d/.test(startShiftAmount?.value || "")) {
      if (startShiftError) {
        startShiftError.textContent = salesLabel("Enter the cash in the drawer. Type 0 if it is empty.", "Andika fedha zilizo kwenye droo. Andika 0 kama haina fedha.");
        startShiftError.hidden = false;
      }
      startShiftAmount?.focus();
      return;
    }
    startShiftConfirm.disabled = true;
    try {
      const b = new FormData(); b.set("action", "open"); b.set("opening_balance", String(num(startShiftAmount?.value)));
      const res = await fetch(`${getBasePath()}api/shifts.php`, { method: "POST", body: b });
      const d = await res.json();
      if (!res.ok || !d.ok) throw new Error(d.message || "Could not start shift.");
      if (d.shift) currentShift = d.shift;
      await refreshShift();
      hideStartShift();
      if (posWorkspace && !posWorkspace.hidden) focusPosSearch();
      if (typeof loadShiftsList === "function") loadShiftsList();
    } catch (err) {
      if (startShiftError) {
        startShiftError.textContent = err instanceof TypeError ? salesLabel("No connection. Check your internet and try again.", "Hakuna mtandao. Angalia intaneti kisha jaribu tena.") : err.message;
        startShiftError.hidden = false;
      }
      refreshShift(); // a shift started on another device also opens the POS
    } finally {
      startShiftConfirm.disabled = false;
    }
  });
  // Shift Summary & Reports Modal
  const shiftSummaryModal = document.querySelector("[data-shift-summary-modal]");
  const shiftSummaryMeta = document.querySelector("[data-shift-summary-meta]");
  const sumTotalSales = document.querySelector("[data-sum-total-sales]");
  const sumCashSales = document.querySelector("[data-sum-cash-sales]");
  const sumExpected = document.querySelector("[data-sum-expected]");
  const sumCounted = document.querySelector("[data-sum-counted]");
  const sumVariance = document.querySelector("[data-sum-variance]");
  const shiftDownloadPdfBtn = document.querySelector("[data-shift-download-pdf]");
  const shiftDownloadExcelBtn = document.querySelector("[data-shift-download-excel]");
  const shiftEmailInput = document.querySelector("[data-shift-email-input]");
  const shiftSendEmailBtn = document.querySelector("[data-shift-send-email]");
  const shiftEmailStatus = document.querySelector("[data-shift-email-status]");
  let activeReportShiftId = 0;

  const openShiftSummaryModal = (s, shiftObj) => {
    activeReportShiftId = s.shift_id || (shiftObj ? shiftObj.id : 0);
    if (shiftSummaryMeta) {
      shiftSummaryMeta.textContent = salesSw()
        ? `Zamu #${activeReportShiftId} · Mhudumu: ${shiftObj?.cashier || "Mhudumu"}`
        : `Shift #${activeReportShiftId} · Cashier: ${shiftObj?.cashier || "Cashier"}`;
    }
    if (sumTotalSales) sumTotalSales.textContent = formatCurrency(s.sales_total || 0);
    if (sumCashSales) sumCashSales.textContent = formatCurrency(s.cash_sales || 0);
    const sumWallet = document.querySelector("[data-sum-wallet-cash]");
    if (sumWallet) sumWallet.textContent = formatCurrency(s.wallet_cash || 0);
    if (sumExpected) sumExpected.textContent = formatCurrency(s.expected_cash || 0);
    if (sumCounted) sumCounted.textContent = formatCurrency(s.closing_balance || 0);
    if (sumVariance) {
      const v = Number(s.variance) || 0;
      sumVariance.textContent = formatCurrency(v);
      sumVariance.style.color = v === 0 ? "#16a34a" : (v < 0 ? "#dc2626" : "#2563eb");
    }
    if (shiftEmailStatus) { shiftEmailStatus.hidden = true; shiftEmailStatus.textContent = ""; }
    showShiftSummary(true);
  };
  // justClosed: with the closing figures. Otherwise only the reports of an earlier shift, whose figures aren't loaded here.
  function showShiftSummary(justClosed) {
    if (!shiftSummaryModal?.hidden) return;
    const title = document.querySelector("#shift-summary-title");
    if (title) title.textContent = justClosed ? salesLabel("Shift Closed Successfully", "Zamu Imefungwa Kikamilifu") : salesLabel("Shift Reports", "Ripoti za Zamu");
    shiftSummaryModal.querySelector("[data-shift-summary-figures]").style.display = justClosed ? "grid" : "none";
    shiftSummaryModal.hidden = false;
    // The phone's Back button closes this page. After closing a shift it takes over that page's Back step.
    if (closeShiftModal && !closeShiftModal.hidden) {
      closeShiftModal.hidden = true;
      history.replaceState({ shiftSummary: true }, "");
    } else {
      history.pushState({ shiftSummary: true }, "");
    }
  }
  function hideShiftSummary() {
    if (!shiftSummaryModal || shiftSummaryModal.hidden) return false;
    shiftSummaryModal.hidden = true;
    history.back(); // drop the Back step added when it opened
    return true;
  }
  window.addEventListener("popstate", () => {
    if (shiftSummaryModal) shiftSummaryModal.hidden = true;
    if (startShiftModal && !startShiftModal.hidden) startShiftAmount?.focus(); // the next shift starts here
  });

  shiftDownloadPdfBtn?.addEventListener("click", () => {
    if (activeReportShiftId) {
      window.open(`${getBasePath()}api/shifts.php?action=export_pdf&id=${activeReportShiftId}`, "_blank");
    }
  });

  shiftDownloadExcelBtn?.addEventListener("click", () => {
    if (activeReportShiftId) {
      window.location.href = `${getBasePath()}api/shifts.php?action=export_excel&id=${activeReportShiftId}`;
    }
  });

  shiftSendEmailBtn?.addEventListener("click", async () => {
    const email = shiftEmailInput?.value?.trim();
    if (!email || !email.includes("@")) {
      if (shiftEmailStatus) {
        shiftEmailStatus.textContent = salesLabel("Please enter a valid email address.", "Tafadhali weka barua pepe sahihi.");
        shiftEmailStatus.style.color = "#dc2626";
        shiftEmailStatus.hidden = false;
      }
      return;
    }
    if (shiftEmailStatus) {
      shiftEmailStatus.textContent = salesLabel("Sending PDF report via email...", "Inatuma ripoti ya PDF kwa barua pepe...");
      shiftEmailStatus.style.color = "var(--color-blue)";
      shiftEmailStatus.hidden = false;
    }
    shiftSendEmailBtn.disabled = true;
    try {
      const b = new FormData();
      b.set("action", "email_report");
      b.set("id", String(activeReportShiftId));
      b.set("email", email);
      const res = await fetch(`${getBasePath()}api/shifts.php`, { method: "POST", body: b });
      const d = await res.json();
      if (!res.ok || !d.ok) throw new Error(d.message || salesLabel("Failed to send email.", "Imeshindikana kutuma barua pepe."));
      if (shiftEmailStatus) {
        shiftEmailStatus.textContent = d.message || salesLabel("Report emailed successfully!", "Ripoti imetumwa kwa barua pepe kikamilifu!");
        shiftEmailStatus.style.color = "#16a34a";
      }
    } catch (err) {
      if (shiftEmailStatus) {
        shiftEmailStatus.textContent = err.message || salesLabel("Failed to send email.", "Imeshindikana kutuma barua pepe.");
        shiftEmailStatus.style.color = "#dc2626";
      }
    } finally {
      shiftSendEmailBtn.disabled = false;
    }
  });

  document.querySelector("[data-shift-summary-done]")?.addEventListener("click", hideShiftSummary);

  const closeShiftConfirm = document.querySelector("[data-close-shift-confirm]");
  closeShiftConfirm?.addEventListener("click", async () => {
    if (closeShiftError) closeShiftError.hidden = true;
    // An empty box is not 0: it would record all the expected cash as missing.
    if (!/\d/.test(closeShiftAmount?.value || "")) {
      if (closeShiftError) {
        closeShiftError.textContent = salesLabel("Enter the cash you counted. Type 0 if the till is empty.", "Andika fedha ulizohesabu. Andika 0 kama droo haina fedha.");
        closeShiftError.hidden = false;
      }
      closeShiftAmount?.focus();
      return;
    }
    closeShiftConfirm.disabled = true;
    try {
      const b = new FormData(); b.set("action", "close"); b.set("closing_balance", String(num(closeShiftAmount?.value)));
      const res = await fetch(`${getBasePath()}api/shifts.php`, { method: "POST", body: b });
      const d = await res.json();
      if (!res.ok || !d.ok) throw new Error(d.message || "Could not close shift.");
      const s = d.summary || {};
      openShiftSummaryModal(s, currentShift);
      await refreshShift();
      if (typeof loadShiftsList === "function") loadShiftsList();
    } catch (err) {
      if (closeShiftError) {
        closeShiftError.textContent = err instanceof TypeError ? salesLabel("No connection. Check your internet and try again.", "Hakuna mtandao. Angalia intaneti kisha jaribu tena.") : err.message;
        closeShiftError.hidden = false;
      }
    } finally {
      closeShiftConfirm.disabled = false;
    }
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-start-shift-open]")) openStartShift();
    else if (e.target.closest("[data-close-shift-open]")) openCloseShift();
  });

  // ---- Shift workspace ----
  const shiftWorkspace = document.querySelector("[data-shift-workspace]");
  const shiftDetailWorkspace = document.querySelector("[data-shift-detail-workspace]");
  const shiftDetailTitle = document.querySelector("[data-shift-detail-title]");
  const shiftDetailSummary = document.querySelector("[data-shift-detail-summary]");
  const shiftDetailItems = document.querySelector("[data-shift-detail-items]");
  const shiftDetailTransactions = document.querySelector("[data-shift-detail-transactions]");
  const shiftListEl = document.querySelector("[data-shift-list]");
  const shiftEmptyEl = document.querySelector("[data-shift-empty]");
  const loadShiftsList = async () => {
    try {
      const res = await fetch(`${getBasePath()}api/shifts.php?action=list`);
      const d = await res.json();
      if (!res.ok || !d.ok) return;
      const list = d.shifts || [];
      if (!list.length) { shiftListEl?.replaceChildren(); if (shiftEmptyEl) shiftEmptyEl.hidden = false; return; }
      if (shiftEmptyEl) shiftEmptyEl.hidden = true;
      if (shiftListEl) {
        shiftListEl.innerHTML = list.map((s) => {
          const open = s.status === "open";
          const o = new Date(String(s.opened_at).replace(" ", "T"));
          const when = isNaN(o.getTime()) ? s.opened_at : ZipooDates.dateTime(o);
          const badge = open ? `<span class="badge-stock in-stock">${salesLabel("Open", "Imefunguliwa")}</span>` : `<span class="badge-stock out-of-stock">${salesLabel("Closed", "Imefungwa")}</span>`;
          const extra = (!open && s.variance != null) ? ` · ${salesLabel("var", "tofauti")} ${formatCurrency(s.variance)}` : "";
          const reportActions = !open ? `
            <div class="shift-list-actions">
              <a href="${getBasePath()}api/shifts.php?action=export_pdf&id=${s.id}" target="_blank" class="btn btn-outline btn-sm" style="font-size:0.75rem;padding:3px 8px;" title="Download PDF Report">📄 PDF</a>
              <a href="${getBasePath()}api/shifts.php?action=export_excel&id=${s.id}" class="btn btn-outline btn-sm" style="font-size:0.75rem;padding:3px 8px;" title="Download Excel Report">📊 Excel</a>
              <button type="button" class="btn btn-outline btn-sm" data-shift-row-email="${s.id}" style="font-size:0.75rem;padding:3px 8px;" title="Send PDF via Email">✉️ Email</button>
            </div>
          ` : "";
          return `<div class="shift-list-card" data-shift-card="${s.id}">
            <button type="button" class="shift-list-main" data-shift-detail-id="${s.id}">
              <div class="shift-list-head">
                <div class="shift-list-title">${salesLabel("Shift", "Zamu")} #${s.id} · ${escH(s.cashier || salesLabel("Cashier", "Mhudumu"))}</div>
                <div>${badge}</div>
              </div>
              <div class="shift-list-meta">${when} · ${salesLabel("open", "mwanzo")} ${formatCurrency(s.opening_balance)}${s.sales_total != null ? ` · ${salesLabel("sales", "mauzo")} ` + formatCurrency(s.sales_total) : ""}${extra}</div>
            </button>
            ${reportActions}
          </div>`;
        }).join("");
      }
    } catch { /* offline */ }
  };

  const renderShiftDetailWorkspace = (report) => {
    const summary = report?.sales_summary || {};
    const shift = report?.shift || {};
    const items = Array.isArray(report?.sold_items) ? report.sold_items : [];
    const transactions = Array.isArray(report?.transactions) ? report.transactions : [];
    if (shiftDetailTitle) shiftDetailTitle.textContent = shiftSalesTitle(shift.id);
    if (shiftDetailSummary) {
      shiftDetailSummary.innerHTML = `
        <div class="stock-kpi-card">
          <span class="kpi-label">${salesLabel("Total Sales", "Jumla ya Mauzo")}</span>
          <strong class="kpi-val">${formatCurrency(summary.total_sales || 0)}</strong>
        </div>
        <div class="stock-kpi-card">
          <span class="kpi-label">${salesLabel("Transactions", "Miamala")}</span>
          <strong class="kpi-val">${Number(summary.tx_count || 0).toLocaleString()}</strong>
        </div>
        <div class="stock-kpi-card">
          <span class="kpi-label">${salesLabel("Cash", "Taslimu")}</span>
          <strong class="kpi-val">${formatCurrency(summary.cash_sales || 0)}</strong>
        </div>
        <div class="stock-kpi-card">
          <span class="kpi-label">${salesLabel("Mobile / Bank", "Simu / Benki")}</span>
          <strong class="kpi-val">${formatCurrency((Number(summary.mobile_sales || 0) || 0) + (Number(summary.bank_sales || 0) || 0))}</strong>
        </div>
      `;
    }
    const itemRows = items.length ? items.map((item) => {
      const qty = Number(item.quantity || 0);
      return `<div class="shift-detail-row">
        <span>${escH(item.item_name || salesLabel("Item", "Bidhaa"))} · ${soldQtyLabel(qty)}</span>
        <strong>${formatCurrency(item.line_total || 0)}</strong>
      </div>`;
    }).join("") : `<p class="shift-detail-empty">${salesLabel("No items sold under this shift.", "Hakuna bidhaa zilizouzwa kwenye zamu hii.")}</p>`;
    if (shiftDetailItems) shiftDetailItems.innerHTML = itemRows;
    const txRows = transactions.length ? transactions.map((tx) => {
      const whenRaw = tx.created_at || tx.issue_date || "";
      const whenDate = new Date(String(whenRaw).replace(" ", "T"));
      const when = isNaN(whenDate.getTime()) ? whenRaw : ZipooDates.dateTime(whenDate);
      return `<div class="shift-detail-row">
        <span>${escH(tx.invoice_number || (salesLabel("Sale #", "Mauzo #") + tx.id))} · ${escH(tx.customer_name || salesLabel("Walk-in Customer", "Mteja wa papo hapo"))} · ${escH(when || "-")}</span>
        <strong>${formatCurrency(tx.total_amount || 0)}</strong>
      </div>`;
    }).join("") : `<p class="shift-detail-empty">${salesLabel("No sales recorded under this shift.", "Hakuna mauzo yaliyorekodiwa kwenye zamu hii.")}</p>`;
    if (shiftDetailTransactions) shiftDetailTransactions.innerHTML = txRows;
  };

  const openShiftDetailsWorkspace = async (button) => {
    const id = Number(button?.dataset.shiftDetailId || 0);
    if (!id) return;
    openWorkspace(shiftDetailWorkspace);
    if (shiftDetailTitle) shiftDetailTitle.textContent = shiftSalesTitle(id);
    if (shiftDetailSummary) shiftDetailSummary.innerHTML = "";
    if (shiftDetailItems) shiftDetailItems.innerHTML = `<p class="shift-detail-empty">${salesLabel("Loading sold items...", "Inapakia bidhaa zilizouzwa...")}</p>`;
    if (shiftDetailTransactions) shiftDetailTransactions.innerHTML = "";
    try {
      const res = await fetch(`${getBasePath()}api/shifts.php?action=report_details&id=${id}`);
      const d = await res.json();
      if (!res.ok || !d.ok) throw new Error(d.message || salesLabel("Could not load shift sold items.", "Imeshindikana kupakia bidhaa za zamu."));
      renderShiftDetailWorkspace(d.report);
    } catch (err) {
      if (shiftDetailItems) shiftDetailItems.innerHTML = `<p class="shift-detail-empty">${escH(err.message || salesLabel("Could not load shift sold items.", "Imeshindikana kupakia bidhaa za zamu."))}</p>`;
    }
  };

  shiftListEl?.addEventListener("click", (e) => {
    const emailBtn = e.target.closest("[data-shift-row-email]");
    if (emailBtn) {
      e.stopPropagation();
      const id = Number(emailBtn.dataset.shiftRowEmail);
      if (id) {
        activeReportShiftId = id;
        if (shiftSummaryMeta) shiftSummaryMeta.textContent = shiftReportsTitle(id);
        if (shiftEmailStatus) { shiftEmailStatus.hidden = true; shiftEmailStatus.textContent = ""; }
        showShiftSummary(false);
      }
      return;
    }
    if (e.target.closest("a")) return;
    const detailBtn = e.target.closest("[data-shift-detail-id]");
    if (detailBtn) openShiftDetailsWorkspace(detailBtn);
  });
  document.querySelectorAll("[data-open-shift-workspace]").forEach((b) => b.addEventListener("click", () => { openWorkspace(shiftWorkspace); refreshShift(); loadShiftsList(); }));
  if (shiftStatusBadge) refreshShift(); // so the Sales page shows Open or Closed correctly from the start
  document.querySelector("[data-shift-close]")?.addEventListener("click", () => closeWorkspace(shiftWorkspace));
  document.querySelector("[data-shift-detail-close]")?.addEventListener("click", () => closeWorkspace(shiftDetailWorkspace));

  // ---- Debts workspace: unpaid counter sales, invoices, laundry orders and rent ----
  const debtsWorkspace = document.querySelector("[data-debts-workspace]");
  const debtsList = document.querySelector("[data-debts-list]");
  const debtsEmpty = document.querySelector("[data-debts-empty]");
  const debtsTotal = document.querySelector("[data-debts-total]");
  const debtsCount = document.querySelector("[data-debts-count]");
  const loadDebts = async () => {
    try {
      // Any source may be off for this business or this person.
      const read = async (url) => {
        try {
          const res = await fetch(`${getBasePath()}${url}`);
          return { status: res.status, ...(await res.json()) };
        } catch { return { ok: false }; }
      };
      const [pos, invoices, other] = await Promise.all([
        read("api/sales.php?history=pos&debt=pay_later&all=1"),
        read("api/sales.php"),
        read("api/dashboard.php?debts=1"),
      ]);
      shopOff = invoices.status === 403;
      if (!pos.ok && !invoices.ok && !other.ok) return;
      const list = [
        ...(pos.ok ? pos.sales || [] : []).map((s) => ({ id: s.id, number: s.receipt_number, type: salesLabel("Pay Later", "Lipa Baadaye"),
          customer: s.customer_name, date: s.created_at, extra: s.cashier, amount: Number(s.amount_due) || 0 })),
        ...(invoices.ok ? invoices.invoices || [] : []).filter((inv) => inv.status === "sent" && Number(inv.total_amount) > Number(inv.amount_paid))
          .map((inv) => ({ id: inv.id, number: inv.invoice_number, type: salesLabel("Invoice", "Ankara"), customer: inv.customer_name,
            date: inv.issue_date, amount: Number(inv.total_amount) - Number(inv.amount_paid) })),
        ...(other.ok ? other.rows || [] : []).map((row) => ({ url: row.url, number: row.number, customer: row.customer, date: row.date, amount: Number(row.amount) || 0,
          type: row.type === "Rent" ? salesLabel("Rent", "Kodi") : salesLabel("Laundry", "Dobi"),
          since: row.type === "Rent" })),
      ].sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
      if (debtsTotal) debtsTotal.textContent = formatCurrency(list.reduce((sum, row) => sum + row.amount, 0));
      if (debtsCount) debtsCount.textContent = String(list.length);
      if (debtsCountBadge) debtsCountBadge.textContent = debtCountLabel(list.length);
      if (!list.length) { debtsList?.replaceChildren(); if (debtsEmpty) debtsEmpty.hidden = false; return; }
      if (debtsEmpty) debtsEmpty.hidden = true;
      if (debtsList) {
        debtsList.innerHTML = list.map((s) => {
          const dt = new Date(String(s.date).replace(" ", "T"));
          // Invoices and rent have a day but no time.
          const day = isNaN(dt.getTime()) ? escH(s.date) : String(s.date).length > 10 ? ZipooDates.dateTime(dt) : ZipooDates.day(s.date);
          const when = s.since ? salesLabel("Unpaid since", "Haijalipwa tangu") + " " + day : day;
          // Laundry orders and rent open their own screens.
          const [open, close] = s.url ? [`a href="${getBasePath()}${escH(s.url)}"`, "a"] : [`button type="button" data-debt-open="${s.id}"`, "button"];
          return saleRow({
            open, close, title: escH(s.number), badge: `<span class="badge-stock out-of-stock">${escH(s.type)}</span>`, amount: s.amount,
            meta: `${escH(s.customer || salesLabel("Walk-in Customer", "Mteja wa papo hapo"))} · ${when}${s.extra ? " · " + escH(s.extra) : ""}`,
          });
        }).join("");
      }
    } catch { /* offline */ }
  };
  document.querySelectorAll("[data-open-debts-workspace]").forEach((b) => b.addEventListener("click", () => { openWorkspace(debtsWorkspace); loadDebts(); }));
  document.querySelector("[data-debts-close]")?.addEventListener("click", () => leaveReport(debtsWorkspace));
  debtsList?.addEventListener("click", (e) => {
    const id = e.target.closest("[data-debt-open]")?.dataset.debtOpen;
    if (id) loadSingleInvoiceAndOpen(id);
  });

  // ---- Sales history workspace ----
  const salesHistoryWorkspace = document.querySelector("[data-sales-history-workspace]");
  const historyList = document.querySelector("[data-history-list]");
  const historyEmpty = document.querySelector("[data-history-empty]");
  const historyCountEl = document.querySelector("[data-history-count]");
  const historyTotalEl = document.querySelector("[data-history-total]");
  let historyRangeVal = "today";
  // A business without Buying & Selling has no sales screen to go back to.
  let historyOnly = false;
  const rangeToDates = (r) => {
    const today = new Date();
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (r === "all") return { from: "", to: "" };
    if (r === "today") return { from: iso(today), to: iso(today) };
    const days = Number(r) || 7;
    const start = new Date(today); start.setDate(start.getDate() - (days - 1));
    return { from: iso(start), to: iso(today) };
  };
  const loadSalesHistory = async () => {
    const { from, to } = rangeToDates(historyRangeVal);
    try {
      const params = new URLSearchParams({ history: "pos" });
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      // Counter sales, plus laundry orders and rent payments. Either source may be off for this business.
      const read = async (url) => {
        const res = await fetch(`${getBasePath()}${url}`);
        const data = await res.json();
        return { status: res.status, ...data };
      };
      params.delete("history");
      const [d, other] = await Promise.all([
        read(`api/sales.php?history=pos&${params}`),
        read(`api/dashboard.php?history=1&${params}`),
      ]);
      historyOnly = d.status === 403;
      if (!d.ok && !other.ok) return;
      const extra = other.ok ? other.items : [];
      const when_ = (row) => String(row.created_at);
      const list = [...(d.ok ? d.sales || [] : []), ...extra].sort((x, y) => when_(y).localeCompare(when_(x)));
      if (historyCountEl) historyCountEl.textContent = saleCountLabel(Number(d.ok ? d.stats.count : 0) + extra.length);
      if (historyTotalEl) historyTotalEl.textContent = formatCurrency(Number(d.ok ? d.stats.total : 0) + extra.reduce((sum, row) => sum + Number(row.total_amount), 0));
      if (!list.length) { historyList?.replaceChildren(); if (historyEmpty) historyEmpty.hidden = false; return; }
      if (historyEmpty) historyEmpty.hidden = true;
      if (historyList) {
        historyList.innerHTML = list.map((s) => {
          const dt = new Date(String(s.created_at).replace(" ", "T"));
          const when = isNaN(dt.getTime()) ? s.created_at : ZipooDates.dateTime(dt);
          if (s.url) {
            return saleRow({
              open: `a href="${getBasePath()}${escH(s.url)}"`, close: "a", title: escH(s.title), amount: s.total_amount,
              meta: `${when} · ${s.source === "rent" ? salesLabel("Rent", "Kodi") : salesLabel("Laundry", "Dobi")}${s.method ? " · " + escH(s.method) : ""}${s.paid_date ? " · " + salesLabel("Paid", "Imelipwa") + " " + ZipooDates.day(s.paid_date) : ""}${s.total_amount < 0 ? " · " + salesLabel("Returned", "Imerudishwa") : ""}`,
            });
          }
          const cancelled = s.status === "cancelled";
          return saleRow({
            open: `button type="button" data-history-open="${Number(s.id)}"`, close: "button", title: escH(s.receipt_number), amount: s.total_amount,
            badge: cancelled ? `<span class="badge-stock out-of-stock">${salesLabel("Cancelled", "Imeghairiwa")}</span>` : "",
            meta: `${when} · ${escH(s.payment_method || "-")}${s.cashier ? " · " + escH(s.cashier) : ""}`,
          });
        }).join("");
      }
    } catch { /* offline */ }
  };
  document.querySelectorAll("[data-open-sales-history-workspace]").forEach((b) => b.addEventListener("click", () => { openWorkspace(salesHistoryWorkspace); loadSalesHistory(); }));
  document.querySelector("[data-sales-history-close]")?.addEventListener("click", () => {
    if (historyOnly) location.assign(`${getBasePath()}dashboard`);
    else closeWorkspace(salesHistoryWorkspace);
  });
  document.querySelectorAll("[data-history-range] .filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-history-range] .filter-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      historyRangeVal = btn.dataset.range || "today";
      loadSalesHistory();
    });
  });
  historyList?.addEventListener("click", (e) => {
    const id = e.target.closest("[data-history-open]")?.dataset.historyOpen;
    if (id) window.open(`${getBasePath()}api/sales.php?action=pdf&id=${id}`, "_blank");
  });

  const renderPosCategories = () => {
    if (!posCategoryFilters) return;
    const cats = Array.from(new Set(cachedProducts.map((p) => p.category || "General"))).sort();
    const all = [{ key: "all", label: salesLabel("All Category", "Kategoria Zote") }].concat(cats.map((c) => ({ key: c, label: c })));
    posCategoryFilters.replaceChildren(...all.map((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-pill" + (posCategory === c.key ? " active" : "");
      btn.textContent = c.label;
      btn.addEventListener("click", () => {
        posCategory = c.key;
        renderPosCategories();
        renderPosProducts();
      });
      return btn;
    }));
  };

  // The computer layout has a keyboard and often a handheld barcode scanner. Phones and tablets keep the plain search.
  const posOnPc = () => window.matchMedia("(min-width: 1024px)").matches;
  const posFilter = createListFilter({
    button: document.querySelector("[data-pos-filter]"),
    onChange: () => renderPosProducts(),
    fields: [
      // Computers have the category buttons beside the list.
      { name: "category", type: "select", className: "list-filter-phone", label: () => salesLabel("Category", "Kategoria"), options: () => [["", salesLabel("All categories", "Kategoria zote")], ...Array.from(new Set(cachedProducts.map((p) => p.category || "General"))).sort().map((c) => [c, c])] },
      { name: "type", type: "choice", label: () => salesLabel("Type", "Aina"), options: () => [["", salesLabel("All", "Zote")], ["product", salesLabel("Products", "Bidhaa")], ["service", salesLabel("Services", "Huduma")]] },
      { name: "stock", type: "choice", label: () => salesLabel("Stock", "Stoku"), options: () => [["", salesLabel("All", "Zote")], ["in", salesLabel("In stock", "Ipo")], ["low", salesLabel("Running low", "Inakaribia kuisha")], ["out", salesLabel("Out of stock", "Imeisha")]] },
      { name: "price", type: "amounts", label: () => salesLabel("Price", "Bei") },
      { name: "sort", type: "select", label: () => salesLabel("Sort by", "Panga kwa"), options: () => [["", salesLabel("Default order", "Mpangilio wa kawaida")], ["name", salesLabel("Name A–Z", "Jina A–Z")], ["low", salesLabel("Lowest price", "Bei ndogo kwanza")], ["high", salesLabel("Highest price", "Bei kubwa kwanza")]] },
    ],
  });
  const posFilterFits = (p) => {
    const [type, stock, category] = [posFilter.get("type"), posFilter.get("stock"), posFilter.get("category")];
    const isService = p.type === "service";
    const left = Number(p.current_stock) || 0;
    if (category && (p.category || "General") !== category) return false;
    if (type && (type === "service") !== isService) return false;
    // A service never runs out.
    if (stock === "in" && !isService && left <= 0) return false;
    if (stock === "low" && (isService || left <= 0 || left > Number(p.min_stock_alert ?? 5))) return false;
    if (stock === "out" && (isService || left > 0)) return false;
    return posFilter.inAmounts("price", p.selling_price);
  };
  const posMatches = () => {
    const q = (posSearch?.value || "").trim().toLowerCase();
    const words = posOnPc() ? q.split(/\s+/) : [q];
    const found = cachedProducts.filter((p) => {
      if (p.status && p.status !== "active") return false;
      if (posCategory !== "all" && (p.category || "General") !== posCategory) return false;
      if (!posFilterFits(p)) return false;
      if (!q) return true;
      // Words may come in any order: "5kg rice" finds "Rice 5kg".
      const text = [p.name, p.sku, p.barcode, p.category].map((f) => String(f || "").toLowerCase()).join("\n");
      return words.every((word) => text.includes(word));
    });
    const by = { name: (a, b) => String(a.name).localeCompare(String(b.name)), low: (a, b) => a.selling_price - b.selling_price, high: (a, b) => b.selling_price - a.selling_price }[posFilter.get("sort")];
    if (by) return found.sort(by);
    if (!q || !posOnPc()) return found;
    const starts = (p) => (String(p.name || "").toLowerCase().startsWith(q) ? 0 : 1);
    return found.sort((a, b) => starts(a) - starts(b)); // names starting with the search come first
  };
  const renderPosProducts = () => {
    if (!posProductList) return;
    const matches = posMatches();

    if (posProductEmpty) posProductEmpty.hidden = matches.length > 0;

    posProductList.replaceChildren(...matches.map((p) => {
      const isProduct = p.type !== "service";
      const stock = Number(p.current_stock) || 0;
      const out = isProduct && stock <= 0;
      const row = document.createElement("button");
      row.type = "button";
      row.className = "pos-product-row" + (out ? " is-out" : "");
      const meta = isProduct ? `${stock} ${p.unit || "pcs"}` : "";
      const metaHtml = meta ? `<span class="pos-product-meta">${meta}${out ? ` — ${salesLabel("Out of stock", "Stoku imeisha")}` : ""}</span>` : "";
      row.innerHTML = `<span class="pos-product-check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="pos-product-text"><span class="pos-product-name">${escH(p.name)}</span>${metaHtml}</span><span class="pos-product-price">${formatCurrency(p.selling_price)}</span>`;
      if (!out) row.addEventListener("click", () => addToPosCart(p));
      const less = document.createElement("button");
      less.type = "button";
      less.className = "pos-product-less";
      less.setAttribute("aria-label", `${salesLabel("Remove one", "Punguza moja")}: ${p.name}`);
      less.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>';
      less.addEventListener("click", () => {
        const line = posCart.find((l) => l.id === p.id);
        if (line) changePosQty(p.id, line.qty - 1);
      });
      const item = document.createElement("div");
      item.className = "pos-product-item";
      item.dataset.productId = p.id;
      item.append(row, less);
      return item;
    }));
    markPosProducts();
  };

  const refreshPosCatalogue = async () => {
    await loadProducts();
    renderPosCategories();
    renderPosProducts();
    renderPosCart();
  };

  // Open / close POS
  document.querySelectorAll("[data-open-pos-workspace]").forEach((btn) => {
    btn.addEventListener("click", openPos);
  });

  // Below desktop width the product list is its own page. It stays open so several products can be added.
  const showPosProducts = (show) => {
    posWorkspace?.classList.toggle("pos-picking", show);
    posFilter.reset();
    posCategory = "all";
    if (posSearch) posSearch.value = "";
    renderPosCategories();
    renderPosProducts();
  };
  let posProductsStep = 0;
  const posProductsOpen = () => Boolean(posWorkspace?.classList.contains("pos-picking"));
  const closePosProducts = () => {
    if (!posProductsOpen()) return;
    showPosProducts(false);
    history.back(); // drop the step added below
  };
  document.querySelector("[data-pos-open-products]")?.addEventListener("click", () => {
    showPosProducts(true);
    posProductsStep = Date.now();
    history.pushState({ posProducts: posProductsStep }, ""); // gives the phone's Back button a step to undo
  });
  document.querySelectorAll("[data-pos-close-products]").forEach((btn) => btn.addEventListener("click", closePosProducts));
  window.addEventListener("popstate", () => {
    // Leaving the scanner lands on the product page's own step, so that page stays.
    if (posProductsOpen() && history.state?.posProducts !== posProductsStep) showPosProducts(false);
  });

  // A scanned code adds the product it belongs to.
  const findPosCode = (text) => {
    const clean = (value) => {
      const code = String(value || "").trim().toLowerCase();
      return /^\d{12,}$/.test(code) ? code.replace(/^0+/, "") : code; // UPC codes are EAN codes without the leading 0
    };
    const code = clean(text);
    return code ? cachedProducts.filter((p) => (!p.status || p.status === "active") && [p.barcode, p.sku].some((v) => clean(v) === code)) : [];
  };
  const posSellable = (p) => p.type === "service" || Number(p.current_stock) > 0;
  const addFoundPosProduct = (product) => {
    addToPosCart(product);
    posProductList?.querySelector(`[data-product-id="${product.id}"] .pos-product-row`)?.scrollIntoView({ block: "center" });
  };
  const usePosScan = (text) => {
    const found = findPosCode(text);
    const only = found.length === 1 ? found[0] : null;
    const sellable = only && posSellable(only);
    posCategory = "all";
    posFilter.reset(); // or the scanned product could stay hidden
    renderPosCategories();
    // Anything that cannot be added straight away is shown as a search instead.
    if (posSearch) posSearch.value = sellable ? "" : only ? only.barcode || only.sku : String(text).trim();
    renderPosProducts();
    if (sellable) addFoundPosProduct(only);
  };
  document.querySelector("[data-pos-scan]")?.addEventListener("click", () => codeScanner.open(usePosScan));

  let posSearchTimer;
  posSearch?.addEventListener("input", () => {
    clearTimeout(posSearchTimer);
    posSearchTimer = setTimeout(renderPosProducts, 150);
  });
  // A handheld scanner types the code very fast and then presses Enter (some press Tab).
  posSearch?.addEventListener("keydown", (event) => {
    const text = posSearch.value.trim();
    if (!posOnPc() || !text || event.isComposing || event.repeat) return;
    const isCode = findPosCode(text).length > 0;
    if (event.key !== "Enter" && !(event.key === "Tab" && !event.shiftKey && isCode)) return;
    event.preventDefault(); // or the same Enter would close a message opened below
    clearTimeout(posSearchTimer);
    const matches = posMatches();
    if (isCode) {
      usePosScan(text);
    } else if (matches.length === 1 && posSellable(matches[0]) && !/^\d+$/.test(text)) {
      // Typed by hand and only one product is left. Numbers must match in full, since a wrong scan could match part of a code.
      posSearch.value = "";
      renderPosProducts();
      addFoundPosProduct(matches[0]);
    } else {
      renderPosProducts();
    }
    if (posSearch.value) posSearch.select(); // the next scan replaces it
  });
  // Scans and typing reach the search wherever the focus was left in the POS.
  document.addEventListener("keydown", (event) => {
    if (!posSearch || !posWorkspace || posWorkspace.hidden || !posOnPc()) return;
    if (event.key.length !== 1 || event.key === " " || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
    if (document.querySelector("dialog[open], .modal-backdrop:not([hidden]), .fullscreen-modal:not([hidden]):not([data-pos-workspace])")) return;
    posSearch.focus();
    posSearch.select();
  });
  function focusPosSearch() {
    if (!posSearch || !posOnPc()) return;
    posSearch.placeholder = salesLabel("Type a name or scan a barcode", "Andika jina au skani barcode");
    posSearch.focus();
  }

  posClearBtn?.addEventListener("click", async () => {
    if (!posCart.length) return;
    const ok = await showConfirmModal({ title: "Clear Cart", message: "Remove all items from this sale?", confirmLabel: "Clear", cancelLabel: "Keep", danger: true });
    if (ok) clearPosCart();
  });

  // Customer selection
  const setPosCustomer = (id, name) => {
    posCustomer = { id: Number(id) || 0, name: name || "Walk-in Customer" };
    if (posCustomerNameEl) posCustomerNameEl.textContent = posCustomer.name;
    if (typeof persistActiveTicket === "function") persistActiveTicket();
  };

  // The customer list is a full page. One tap on a name selects it and goes back to the sale.
  const posCustomerFilter = createListFilter({
    button: document.querySelector("[data-pos-customers-filter]"),
    onChange: () => renderPosCustomers(),
    fields: [
      { name: "phone", type: "choice", label: () => salesLabel("Phone number", "Namba ya simu"), options: () => [["", salesLabel("All", "Wote")], ["yes", salesLabel("With phone", "Wenye simu")], ["no", salesLabel("No phone", "Wasio na simu")]] },
      { name: "tin", type: "choice", label: () => "TIN", options: () => [["", salesLabel("All", "Wote")], ["yes", salesLabel("With TIN", "Wenye TIN")], ["no", salesLabel("No TIN", "Wasio na TIN")]] },
      { name: "address", type: "text", label: () => salesLabel("Address", "Anwani") },
      { name: "added", type: "dates", label: () => salesLabel("Date added", "Tarehe ya kuongezwa") },
      { name: "sort", type: "select", label: () => salesLabel("Sort by", "Panga kwa"), options: () => [["", salesLabel("Name A–Z", "Jina A–Z")], ["za", salesLabel("Name Z–A", "Jina Z–A")], ["new", salesLabel("Newest first", "Wapya kwanza")]] },
    ],
  });
  const filterPosCustomers = (customers) => {
    const has = (name, value) => !posCustomerFilter.get(name) || (posCustomerFilter.get(name) === "yes") === Boolean(String(value || "").trim());
    const address = posCustomerFilter.get("address").toLowerCase();
    const shown = customers.filter((c) => has("phone", c.phone) && has("tin", c.tin)
      && (!address || String(c.address || "").toLowerCase().includes(address)) && posCustomerFilter.inDates("added", c.created_at));
    const by = { za: (a, b) => String(b.full_name).localeCompare(String(a.full_name)), new: (a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")) || b.id - a.id }[posCustomerFilter.get("sort")];
    return by ? shown.sort(by) : shown;
  };
  function renderPosCustomers() {
    if (!posCustomersList) return;
    const walkIn = { id: 0, full_name: "Walk-in Customer", phone: "" };
    const query = (posCustomersSearch?.value || "").trim().toLowerCase();
    const digits = query.replace(/[\s()+-]/g, "").replace(/^0+/, ""); // 0712... also finds +255 712...
    const isPhone = /^\d+$/.test(digits);
    const shown = [...(posCustomerFilter.active() ? [] : [walkIn]), ...filterPosCustomers(cachedCustomers)].filter((c) => !query
      || `${c.full_name || ""} ${c.id ? "" : salesLabel("", "Mteja wa papo hapo")}`.toLowerCase().includes(query)
      || (isPhone && String(c.phone || "").replace(/\D/g, "").includes(digits)));
    posCustomersList.replaceChildren(...shown.map((c) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "pos-customers-row";
      row.setAttribute("aria-pressed", String(Number(c.id) === posCustomer.id));
      row.innerHTML = '<span class="pos-customers-check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="pos-customers-text"><strong></strong><small></small></span>';
      row.querySelector("strong").textContent = c.id ? c.full_name : salesLabel("Walk-in Customer", "Mteja wa papo hapo");
      row.querySelector("small").textContent = c.phone || "";
      row.addEventListener("click", () => {
        setPosCustomer(c.id, c.full_name);
        closePosCustomers();
      });
      return row;
    }));
    if (posCustomersEmpty) posCustomersEmpty.hidden = shown.length > 0;
  }
  function closePosCustomers() {
    if (!posCustomersPage?.open) return false;
    const steps = posCustomerAdding() ? 2 : 1;
    posCustomersPage.close();
    history.go(-steps); // drop the Back steps added when it opened
    return true;
  }
  // The new-customer form takes the place of the list, one Back step further in.
  function posCustomerAdding() { return Boolean(posCustomersPage?.classList.contains("is-adding")); }
  const showPosCustomerForm = (show) => {
    posCustomersPage?.classList.toggle("is-adding", show);
    if (posCustomersTitle) posCustomersTitle.textContent = show ? salesLabel("Add new customer", "Ongeza mteja mpya") : salesLabel("Select Customer", "Chagua Mteja");
    if (posCustomerError) posCustomerError.hidden = true;
  };
  const posCustomersBack = () => { if (posCustomerAdding()) history.back(); else closePosCustomers(); };
  document.querySelector("[data-pos-customer-add]")?.addEventListener("click", () => {
    if (!posCustomerForm || posCustomerAdding()) return;
    // What was searched for is usually the customer being added.
    const typed = (posCustomersSearch?.value || "").trim();
    const isPhone = /^[\d\s()+-]+$/.test(typed);
    posCustomerForm.elements.full_name.value = isPhone ? "" : typed;
    posCustomerForm.elements.phone.value = isPhone ? typed : "";
    posCustomerForm.elements.tin.value = "";
    showPosCustomerForm(true);
    history.pushState({ posCustomers: "new" }, "");
    posCustomerForm.elements.full_name.focus();
  });
  posCustomerForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (posCustomerSave?.disabled) return;
    const fail = (message) => { if (posCustomerError) { posCustomerError.textContent = message; posCustomerError.hidden = false; } };
    const name = posCustomerForm.elements.full_name.value.trim();
    if (!name) {
      fail(salesLabel("Enter the customer's name.", "Andika jina la mteja."));
      posCustomerForm.elements.full_name.focus();
      return;
    }
    if (posCustomerError) posCustomerError.hidden = true;
    if (posCustomerSave) posCustomerSave.disabled = true;
    const ticket = activeTicketId;
    try {
      const body = new FormData(posCustomerForm);
      body.set("action", "create");
      body.set("full_name", name);
      const res = await fetch(`${getBasePath()}api/customers.php`, { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok || !data.customer) throw new Error(data.message || salesLabel("Could not save the customer.", "Imeshindikana kuhifadhi mteja."));
      cachedCustomers = [...cachedCustomers, data.customer].sort((a, b) => String(a.full_name).localeCompare(String(b.full_name)));
      // Closed while saving: the customer is kept, but this sale is left as it was.
      if (!posCustomerAdding() || !posCustomersPage.open || ticket !== activeTicketId) return;
      setPosCustomer(data.customer.id, data.customer.full_name);
      closePosCustomers();
    } catch (err) {
      fail(err instanceof TypeError ? salesLabel("No connection. Check your internet and try again.", "Hakuna mtandao. Angalia intaneti kisha jaribu tena.") : err.message);
    } finally {
      if (posCustomerSave) posCustomerSave.disabled = false;
    }
  });
  posChangeCustomerBtn?.addEventListener("click", () => {
    if (!posCustomersPage || posCustomersPage.open) return;
    if (posCustomersSearch) posCustomersSearch.value = "";
    posCustomerFilter.reset();
    showPosCustomerForm(false);
    renderPosCustomers();
    posCustomersPage.showModal();
    posCustomersList?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: "center" });
    history.pushState({ posCustomers: true }, "");
  });
  posCustomersSearch?.addEventListener("input", renderPosCustomers);
  document.querySelector("[data-pos-customers-close]")?.addEventListener("click", posCustomersBack);
  posCustomersPage?.addEventListener("cancel", (event) => { event.preventDefault(); posCustomersBack(); });
  window.addEventListener("popstate", () => {
    if (!posCustomersPage?.open) return;
    if (posCustomerAdding() && history.state?.posCustomers) showPosCustomerForm(false);
    else if (!history.state?.posCustomers) posCustomersPage.close(); // closing the filters lands on this page's own step
  });

  // New product or service, added without leaving the sale.
  const posItemPage = document.querySelector("[data-pos-item-page]");
  const posItemForm = document.querySelector("[data-pos-item-form]");
  const posItemError = document.querySelector("[data-pos-item-error]");
  const posItemSave = document.querySelector("[data-pos-item-save]");
  attachThousandsFormatting(posItemForm?.elements.selling_price);
  const posItemCode = document.querySelector("[data-pos-item-code]");
  let posItemBarcode = ""; // an unknown code that was scanned into the search is saved with the new product
  const syncPosItemType = () => {
    const isService = posItemForm?.elements.type.value === "service";
    posItemForm?.querySelectorAll("[data-pos-item-product]").forEach((field) => { field.hidden = isService; });
    if (posItemCode) posItemCode.hidden = isService || !posItemBarcode;
  };
  posItemForm?.querySelectorAll('[name="type"]').forEach((radio) => radio.addEventListener("change", syncPosItemType));
  function closePosItem() {
    if (!posItemPage?.open) return false;
    posItemPage.close();
    history.back(); // drop the Back step added when it opened
    return true;
  }
  document.querySelector("[data-pos-item-add]")?.addEventListener("click", () => {
    if (!posItemPage || !posItemForm || posItemPage.open) return;
    posItemForm.reset();
    // What was searched for, or scanned without a match, is usually the item being added.
    const typed = (posSearch?.value || "").trim();
    const isCode = /^\d{6,}$/.test(typed);
    posItemForm.elements.name.value = isCode ? "" : typed;
    posItemBarcode = isCode ? typed : "";
    if (posItemCode) posItemCode.textContent = `Barcode: ${posItemBarcode}`;
    posItemForm.elements.initial_stock.value = "1";
    if (posItemError) posItemError.hidden = true;
    syncPosItemType();
    posItemPage.showModal();
    history.pushState({ posItem: true, posProducts: posProductsStep }, ""); // the product page below stays open
    (posItemForm.elements.name.value ? posItemForm.elements.selling_price : posItemForm.elements.name).focus();
  });
  document.querySelector("[data-pos-item-close]")?.addEventListener("click", closePosItem);
  posItemPage?.addEventListener("cancel", (event) => { event.preventDefault(); closePosItem(); });
  window.addEventListener("popstate", () => {
    if (posItemPage?.open) posItemPage.close();
  });
  // Enter goes from the name to the price, then saves.
  posItemForm?.elements.name.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.isComposing || posItemForm.elements.selling_price.value) return;
    event.preventDefault();
    posItemForm.elements.selling_price.focus();
  });
  posItemForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (posItemSave?.disabled) return;
    const fields = posItemForm.elements;
    const plain = (value) => Number(String(value || "").replace(/,/g, "")) || 0;
    const fail = (message, field) => {
      if (posItemError) { posItemError.textContent = message; posItemError.hidden = false; }
      field?.focus();
    };
    const isService = fields.type.value === "service";
    const name = fields.name.value.trim();
    const barcode = isService ? "" : posItemBarcode;
    const price = plain(fields.selling_price.value);
    const stock = isService ? 0 : plain(fields.initial_stock.value);
    if (!name) return fail(salesLabel("Enter the name.", "Andika jina."), fields.name);
    if (!(price > 0)) return fail(salesLabel("Enter the selling price.", "Andika bei ya kuuza."), fields.selling_price);
    if (!isService && !(stock >= 1)) return fail(salesLabel("Enter how many you have, at least 1.", "Andika idadi uliyonayo, angalau 1."), fields.initial_stock);
    const same = cachedProducts.find((p) => (!p.status || p.status === "active") && String(p.name || "").trim().toLowerCase() === name.toLowerCase())
      || (barcode ? findPosCode(barcode)[0] : null);
    if (same) return fail(salesLabel(`"${same.name}" is already in your products. Go back and search for it.`, `"${same.name}" tayari ipo kwenye bidhaa zako. Rudi nyuma uitafute.`));
    if (posItemError) posItemError.hidden = true;
    if (posItemSave) posItemSave.disabled = true;
    const ticket = activeTicketId;
    try {
      const body = new FormData();
      body.set("action", "create");
      body.set("type", isService ? "service" : "product");
      body.set("name", name);
      body.set("selling_price", String(price));
      body.set("initial_stock", String(stock));
      body.set("barcode", barcode);
      body.set("category", posCategory === "all" ? "General" : posCategory);
      body.set("unit", isService ? "service" : "pcs");
      body.set("vat_applicable", "1"); // the same defaults as the full form
      body.set("tax_inclusive", "0");
      const res = await fetch(`${getBasePath()}api/items.php`, { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok || !data.item) throw new Error(data.message || salesLabel("Could not save the item.", "Imeshindikana kuhifadhi bidhaa."));
      cachedProducts = [...cachedProducts, data.item].sort((a, b) => String(a.name).localeCompare(String(b.name)));
      const stillHere = posItemPage.open && ticket === activeTicketId;
      if (stillHere && posSearch) posSearch.value = "";
      if (stillHere) posFilter.reset();
      renderPosCategories();
      renderPosProducts();
      // Closed while saving: the item is kept, but the sale is left as it was.
      if (!stillHere) return;
      closePosItem();
      addFoundPosProduct(data.item);
      focusPosSearch();
    } catch (err) {
      fail(err instanceof TypeError ? salesLabel("No connection. Check your internet and try again.", "Hakuna mtandao. Angalia intaneti kisha jaribu tena.") : err.message);
    } finally {
      if (posItemSave) posItemSave.disabled = false;
    }
  });

  // Checkout flow
  // Format a typed amount with thousand separators, keeping an optional decimal part.
  const groupAmount = (raw) => {
    let s = String(raw).replace(/[^0-9.]/g, "");
    const dot = s.indexOf(".");
    if (dot !== -1) {
      s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, "");
    }
    let [intPart = "", decPart] = s.split(".");
    intPart = intPart.replace(/^0+(?=\d)/, "");
    const grouped = intPart === "" ? "" : Number(intPart).toLocaleString("en-US");
    if (s.includes(".")) return `${grouped || "0"}.${(decPart || "").slice(0, 2)}`;
    return grouped;
  };

  const updatePosChange = () => {
    const { total } = posTotals();
    const paid = num(posAmountPaid?.value);
    const change = paid > total ? paid - total : 0;
    if (posChangeDue) posChangeDue.textContent = formatCurrency(change);
    if (posCheckoutError) posCheckoutError.hidden = true; // the amount or method changed
  };

  // Mobile Money / Card / Bank are exact electronic payments: auto-fill the total and lock
  // the field. Cash stays editable with live thousand-separator formatting and keypad.
  const posKeypad = document.querySelector("[data-pos-keypad]");
  const posReceivedBox = document.querySelector("[data-pos-received-box]");
  const posBackspaceBtn = document.querySelector('[data-pos-key="backspace"]');

  const appendKeyToAmount = (keyVal) => {
    if (!posAmountPaid || posAmountPaid.disabled) return;
    let raw = String(posAmountPaid.value || "").replace(/[^0-9]/g, "");
    if (keyVal === "0" || keyVal === "00" || keyVal === "000") {
      if (!raw || raw === "0") {
        raw = "0";
      } else {
        raw += keyVal;
      }
    } else {
      if (raw === "0") raw = "";
      raw += keyVal;
    }
    posAmountPaid.value = groupAmount(raw);
    updatePosChange();
  };

  const backspaceAmount = () => {
    if (!posAmountPaid || posAmountPaid.disabled) return;
    let raw = String(posAmountPaid.value || "").replace(/[^0-9]/g, "");
    if (raw.length > 1) {
      raw = raw.slice(0, -1);
    } else {
      raw = "";
    }
    posAmountPaid.value = groupAmount(raw);
    updatePosChange();
  };

  posKeypad?.addEventListener("click", (e) => {
    const key = e.target.closest("[data-pos-key]");
    if (!key) return;
    const val = key.dataset.posKey;
    if (val === "backspace") {
      backspaceAmount();
    } else if (val) {
      appendKeyToAmount(val);
    }
  });

  posBackspaceBtn?.addEventListener("click", backspaceAmount);

  const applyAmountForMethod = ({ clearCash = false } = {}) => {
    if (!posAmountPaid) return;
    if (posPayment === "cash") {
      posAmountPaid.disabled = false;
      if (clearCash) posAmountPaid.value = "";
      if (posKeypad) posKeypad.classList.remove("pos-keypad-disabled");
    } else if (posPayment === "pay_later") {
      posAmountPaid.value = "0";
      posAmountPaid.disabled = true;
      if (posKeypad) posKeypad.classList.add("pos-keypad-disabled");
    } else {
      const { total } = posTotals();
      posAmountPaid.value = groupAmount(Math.round(total));
      posAmountPaid.disabled = true;
      if (posKeypad) posKeypad.classList.add("pos-keypad-disabled");
    }
    updatePosChange();
  };

  // Full page: the phone's Back button returns to the sale.
  function closePosCheckout() {
    if (!posCheckoutModal || posCheckoutModal.hidden) return false;
    posCheckoutModal.hidden = true;
    history.back(); // drop the Back step added when it opened
    return true;
  }
  window.addEventListener("popstate", () => { if (posCheckoutModal) posCheckoutModal.hidden = true; });

  const openPosCheckout = () => {
    if (!posCart.length || !posCheckoutModal?.hidden) return;
    const { subtotal, tax, rate, total } = posTotals();
    if (posCheckoutCustomer) posCheckoutCustomer.textContent = posCustomer.name;
    if (posCheckoutSubtotal) posCheckoutSubtotal.textContent = formatCurrency(subtotal);
    if (posCheckoutVatRow) posCheckoutVatRow.hidden = !invVatConfig.enabled;
    if (posCheckoutVatRate) posCheckoutVatRate.textContent = String(rate);
    if (posCheckoutVat) posCheckoutVat.textContent = formatCurrency(tax);
    if (posCheckoutTotal) posCheckoutTotal.textContent = formatCurrency(total);
    if (posCheckoutError) posCheckoutError.hidden = true;
    if (posAmountPaid) posAmountPaid.value = "";
    posPayment = "cash";
    posPaymentMethods?.querySelectorAll("[data-pos-payment]").forEach((b) => {
      b.classList.toggle("active", (b.dataset.posPayment || "cash") === "cash");
    });
    applyAmountForMethod({ clearCash: true });
    if (posCheckoutModal) posCheckoutModal.hidden = false;
    history.pushState({ posCheckout: true }, "");
    if (window.innerWidth >= 768) {
      setTimeout(() => { posAmountPaid?.focus(); }, 60);
    }
  };

  posCheckoutBtn?.addEventListener("click", openPosCheckout);
  posCheckoutCloseBtn?.addEventListener("click", closePosCheckout);
  posAmountPaid?.addEventListener("input", () => {
    posAmountPaid.value = groupAmount(posAmountPaid.value);
    updatePosChange();
  });
  posAmountPaid?.addEventListener("focus", () => {
    if (posPayment === "cash" && posKeypad) {
      posKeypad.classList.remove("pos-keypad-disabled");
    }
  });

  posPaymentMethods?.querySelectorAll("[data-pos-payment]").forEach((btn) => {
    btn.addEventListener("click", () => {
      posPaymentMethods.querySelectorAll("[data-pos-payment]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      posPayment = btn.dataset.posPayment || "cash";
      applyAmountForMethod({ clearCash: true });
      if (typeof persistActiveTicket === "function") persistActiveTicket();
    });
  });

  posCompleteSaleBtn?.addEventListener("click", async () => {
    if (!posCart.length) return;
    if (posCheckoutError) posCheckoutError.hidden = true;
    // Cash must be counted and typed in. The server takes a smaller amount as paid in full, so stop it here.
    const cashDue = Math.round(posTotals().total); // totals are shown without cents
    if (posPayment === "cash" && num(posAmountPaid?.value) < cashDue) {
      if (posCheckoutError) {
        posCheckoutError.textContent = num(posAmountPaid?.value) > 0
          ? salesLabel(`The cash received is less than the total of ${formatCurrency(cashDue)}.`, `Pesa iliyopokelewa ni pungufu ya jumla ya ${formatCurrency(cashDue)}.`)
          : salesLabel("Enter the cash amount received.", "Andika kiasi cha pesa taslimu kilichopokelewa.");
        posCheckoutError.hidden = false;
      }
      posAmountPaid?.focus();
      return;
    }
    posCompleteSaleBtn.disabled = true;
    try {
      const items = posCart.map((l) => ({ item_id: l.id, quantity: l.qty, unit_price: l.price }));
      const body = new FormData();
      if (posPayment === "wallet") {
        if (!posCustomer.id) throw new Error("Choose the customer to pay from their wallet.");
        if (!navigator.onLine) throw new Error("Paying from the wallet needs a connection.");
      }
      body.set("action", "create_pos_sale");
      body.set("items", JSON.stringify(items));
      body.set("customer_id", String(posCustomer.id || 0));
      body.set("payment_method", posPayment);
      const paid = posPayment === "pay_later" ? 0 : num(posAmountPaid?.value);
      if (paid > 0) body.set("amount_paid", String(paid));

      const res = await fetch(`${getBasePath()}api/sales.php`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not complete the sale.");

      lastSale = data;
      closePosCheckout();
      if (posReceiptNumber) posReceiptNumber.textContent = data.receipt_number || "";
      if (posReceiptTotal) posReceiptTotal.textContent = formatCurrency(data.total_amount);
      if (posReceiptPaid) posReceiptPaid.textContent = formatCurrency(data.amount_paid);
      if (posReceiptChange) posReceiptChange.textContent = formatCurrency(data.change_due);
      if (posReceiptModal) posReceiptModal.hidden = false;

      // The completed sale's ticket is done — drop it and move to the next.
      dropActiveTicketAfterSale();
      await refreshPosCatalogue();
      await refreshShift();
      loadInvoices(invoicesSearch?.value.trim() || "");
    } catch (err) {
      if (posCheckoutError) {
        posCheckoutError.textContent = err.message || "Could not complete the sale.";
        posCheckoutError.hidden = false;
      }
    } finally {
      posCompleteSaleBtn.disabled = false;
    }
  });

  posReceiptPrintBtn?.addEventListener("click", () => {
    if (!lastSale) return;
    window.open(`${getBasePath()}api/sales.php?action=pdf&id=${lastSale.sale_id}`, "_blank");
  });
  posNewSaleBtn?.addEventListener("click", () => { if (posReceiptModal) posReceiptModal.hidden = true; focusPosSearch(); });

  // ---- Init ----
  loadProducts();
  loadCustomers();
  loadInvoices();
  loadOtherStats();

  const salesParams = new URLSearchParams(window.location.search);
  const targetWorkspace = salesParams.get("workspace") || salesParams.get("view");
  if (targetWorkspace === "pos") {
    openPos();
  } else if (targetWorkspace === "invoices") {
    openWorkspace(invoicesWorkspace);
    loadInvoices(invoicesSearch?.value.trim() || "");
  } else if (targetWorkspace === "reports") {
    openWorkspace(reportsWorkspace);
    loadSalesReports();
  } else if (targetWorkspace === "history") {
    openWorkspace(salesHistoryWorkspace);
    loadSalesHistory();
  } else if (targetWorkspace === "debts") {
    openWorkspace(debtsWorkspace);
    loadDebts();
  }
};

const setupBankPage = () => {
  const page = document.querySelector("[data-bank-page]");
  if (!page) return;

  const currency = getStoredBusinessState().selectedBusiness?.currency || "TZS";
  const fmt = (a) => `${(Number(a) || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })} ${currency}`;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const typeIcon = (t) => svgMarkup(t === "bank" ? "bank" : t === "mobile" ? "mobile" : "cash");
  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    try {
      const d = new Date(String(dateStr).replace(" ", "T"));
      return isNaN(d.getTime()) ? dateStr : ZipooDates.day(d);
    } catch { return dateStr; }
  };

  // KPI refs
  const kpiCash = document.querySelector("[data-kpi-cash]");
  const kpiBank = document.querySelector("[data-kpi-bank]");
  const kpiMobile = document.querySelector("[data-kpi-mobile]");
  const kpiNet = document.querySelector("[data-kpi-net]");
  const accountsCountBadge = document.querySelector("[data-accounts-count-badge]");

  // Workspaces
  const accountsWorkspace = document.querySelector("[data-accounts-workspace]");
  const activityWorkspace = document.querySelector("[data-activity-workspace]");
  const reconciliationWorkspace = document.querySelector("[data-reconciliation-workspace]");
  const detailWorkspace = document.querySelector("[data-account-detail-workspace]");
  const openWorkspace = (el, refresh) => { if (el) { el.hidden = false; if (typeof refresh === "function") refresh(); } };
  const closeWorkspace = (el) => { if (el) el.hidden = true; };

  // Lists
  const accountsList = document.querySelector("[data-accounts-list]");
  const accountsEmpty = document.querySelector("[data-accounts-empty]");
  const activityList = document.querySelector("[data-activity-list]");
  const activityEmpty = document.querySelector("[data-activity-empty]");
  const reconciliationStatus = document.querySelector("[data-reconciliation-status]");
  const reconciliationPeriods = document.querySelector("[data-reconciliation-periods]");
  const reconciliationList = document.querySelector("[data-reconciliation-list]");
  const reconSales = document.querySelector("[data-recon-sales]");
  const reconCollected = document.querySelector("[data-recon-collected]");
  const reconDebts = document.querySelector("[data-recon-debts]");
  const reconExpenses = document.querySelector("[data-recon-expenses]");

  // Detail refs
  const detailName = document.querySelector("[data-account-detail-name]");
  const detailMeta = document.querySelector("[data-account-detail-meta]");
  const detailBalance = document.querySelector("[data-account-detail-balance]");
  const detailTxns = document.querySelector("[data-account-txns]");
  const detailTxnsEmpty = document.querySelector("[data-account-txns-empty]");

  // Account form
  const accountFormModal = document.querySelector("[data-account-form-modal]");
  const accountForm = document.querySelector("[data-account-form]");
  const accountFormTitle = document.querySelector("[data-account-form-title]");
  const accountFormId = document.querySelector("[data-account-form-id]");
  const accountFormType = document.querySelector("[data-account-form-type]");
  const accountBankFields = document.querySelector("[data-account-bank-fields]");
  const accountOpeningField = document.querySelector("[data-account-opening-field]");
  const accountFormDefault = document.querySelector("[data-account-form-default]");
  const accountFormError = document.querySelector("[data-account-form-error]");
  const accountFormSubmit = document.querySelector("[data-account-form-submit]");

  // Money modal
  const moneyModal = document.querySelector("[data-money-modal]");
  const moneyForm = document.querySelector("[data-money-form]");
  const moneyTitle = document.querySelector("[data-money-title]");
  const moneyAction = document.querySelector("[data-money-action]");
  const moneyAccountId = document.querySelector("[data-money-account-id]");
  const moneyAccountName = document.querySelector("[data-money-account-name]");
  const moneyError = document.querySelector("[data-money-error]");
  const moneySubmit = document.querySelector("[data-money-submit]");

  // Transfer modal
  const transferModal = document.querySelector("[data-transfer-modal]");
  const transferForm = document.querySelector("[data-transfer-form]");
  const transferFromId = document.querySelector("[data-transfer-from-id]");
  const transferFromName = document.querySelector("[data-transfer-from-name]");
  const transferTo = document.querySelector("[data-transfer-to]");
  const transferError = document.querySelector("[data-transfer-error]");
  const transferSubmit = document.querySelector("[data-transfer-submit]");

  let accountsCache = [];
  let currentAccount = null;
  let reconciliationPeriod = "month";

  const renderAccounts = (accounts = [], summary = null) => {
    accountsCache = accounts;
    if (summary) {
      if (kpiCash) kpiCash.textContent = fmt(summary.cash);
      if (kpiBank) kpiBank.textContent = fmt(summary.bank);
      if (kpiMobile) kpiMobile.textContent = fmt(summary.mobile);
      if (kpiNet) kpiNet.textContent = fmt(summary.net);
    }
    if (accountsCountBadge) accountsCountBadge.textContent = `${accounts.length} account${accounts.length === 1 ? "" : "s"}`;

    if (!accounts.length) {
      accountsList?.replaceChildren();
      if (accountsEmpty) accountsEmpty.hidden = false;
      return;
    }
    if (accountsEmpty) accountsEmpty.hidden = true;
    if (accountsList) {
      accountsList.innerHTML = accounts.map((a) => {
        const defBadge = a.is_default ? ` <span class="badge-stock in-stock">Default</span>` : "";
        return `
          <button type="button" class="settings-list-row" data-acc-open="${a.id}" style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:12px 14px;background:#fff;border:1px solid var(--color-line);border-radius:10px;cursor:pointer;text-align:left;">
            <span style="display:flex;align-items:center;gap:10px;min-width:0;">
              <span class="customer-avatar" style="width:38px;height:38px;font-size:1.1rem;">${typeIcon(a.type)}</span>
              <span style="min-width:0;">
                <span style="display:block;font-weight:800;color:var(--color-navy);font-size:0.94rem;">${esc(a.name)}${defBadge}</span>
                <span style="display:block;font-size:0.78rem;color:var(--color-muted);">${esc(a.type_label)}</span>
              </span>
            </span>
            <strong style="color:var(--color-blue);font-size:0.95rem;white-space:nowrap;">${a.balance === null ? "Balance hidden" : fmt(a.balance)}</strong>
          </button>`;
      }).join("");
    }
  };

  const loadAccounts = async () => {
    try {
      const res = await fetch(`${getBasePath()}api/accounts.php`);
      const data = await res.json();
      if (res.ok && data.ok) renderAccounts(data.accounts || [], data.summary || null);
    } catch { /* offline */ }
  };

  const renderDetail = (account) => {
    currentAccount = account;
    if (detailName) detailName.textContent = account.name;
    if (detailMeta) {
      const extra = [account.type_label, account.bank_name, account.account_number].filter(Boolean).map(esc).join(" • ");
      detailMeta.textContent = extra;
    }
    if (detailBalance) detailBalance.textContent = fmt(account.balance);

    const txns = account.transactions || [];
    if (!txns.length) {
      detailTxns?.replaceChildren();
      if (detailTxnsEmpty) detailTxnsEmpty.hidden = false;
    } else {
      if (detailTxnsEmpty) detailTxnsEmpty.hidden = true;
      if (detailTxns) {
        detailTxns.innerHTML = txns.map((t) => {
          const inbound = t.direction === "in";
          const sign = inbound ? "+" : "−";
          const color = inbound ? "#16a34a" : "#dc2626";
          const sub = [t.type_label, t.notes].filter(Boolean).map(esc).join(" • ");
          return `
            <div class="settings-list-row" style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:10px 14px;background:#fff;border:1px solid var(--color-line);border-radius:10px;">
              <div style="min-width:0;text-align:left;">
                <div style="font-weight:700;color:var(--color-navy);font-size:0.88rem;">${esc(t.type_label)}</div>
                <div style="font-size:0.75rem;color:var(--color-muted);">${esc(sub)}${sub ? " • " : ""}${formatDate(t.created_at)}</div>
              </div>
              <strong style="color:${color};white-space:nowrap;">${sign}${fmt(t.amount)}</strong>
            </div>`;
        }).join("");
      }
    }
  };

  const openAccountDetail = async (id) => {
    try {
      const res = await fetch(`${getBasePath()}api/accounts.php?id=${encodeURIComponent(id)}`);
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Account not found.");
      renderDetail(data.account);
      if (detailWorkspace) detailWorkspace.hidden = false;
    } catch (err) {
      await showAppModal("Bank & Cash", err.message || "Please try again.");
    }
  };

  const openAccountForm = (account = null) => {
    if (!accountForm) return;
    accountForm.reset();
    if (accountFormError) accountFormError.hidden = true;
    if (accountFormId) accountFormId.value = account ? String(account.id) : "";
    if (accountFormTitle) accountFormTitle.textContent = account ? "Edit Account" : "Add Account";
    if (account) {
      accountForm.elements.name.value = account.name || "";
      accountForm.elements.bank_name.value = account.bank_name || "";
      accountForm.elements.account_number.value = account.account_number || "";
      if (accountOpeningField) accountOpeningField.hidden = true; // opening balance immutable after creation
      if (accountFormDefault) { accountFormDefault.checked = !!account.is_default; accountFormDefault.disabled = !!account.is_default; }
    } else {
      if (accountOpeningField) accountOpeningField.hidden = false;
      if (accountFormDefault) accountFormDefault.disabled = false;
    }
    // Sync the styled account-type select (dispatch updates its label, active state and bank fields).
    if (accountFormType) {
      const desiredType = account ? (account.type || "cash") : "cash";
      accountFormType.value = desiredType;
      accountFormType.setAttribute("value", desiredType);
      accountFormType.dispatchEvent(new Event("change", { bubbles: true }));
    }
    toggleBankFields();
    if (accountFormModal) accountFormModal.hidden = false;
  };

  const toggleBankFields = () => {
    const t = accountFormType?.value || "cash";
    if (accountBankFields) accountBankFields.hidden = (t === "cash");
  };
  accountFormType?.addEventListener("change", toggleBankFields);

  const openMoney = (action, account) => {
    if (!moneyForm || !account) return;
    moneyForm.reset();
    if (moneyError) moneyError.hidden = true;
    if (moneyAction) moneyAction.value = action;
    if (moneyAccountId) moneyAccountId.value = String(account.id);
    if (moneyAccountName) moneyAccountName.textContent = account.name;
    const titles = { deposit: "Deposit", withdraw: "Withdraw", expense: "Record Expense" };
    if (moneyTitle) moneyTitle.textContent = titles[action] || "Transaction";
    if (moneySubmit) moneySubmit.textContent = titles[action] || "Confirm";
    if (moneyModal) moneyModal.hidden = false;
  };

  const openTransfer = (account) => {
    if (!transferForm || !account) return;
    transferForm.reset();
    if (transferError) transferError.hidden = true;
    if (transferFromId) transferFromId.value = String(account.id);
    if (transferFromName) transferFromName.textContent = account.name;
    if (transferTo) {
      transferTo.innerHTML = accountsCache
        .filter((a) => String(a.id) !== String(account.id))
        .map((a) => `<option value="${a.id}">${esc(a.name)} (${esc(a.type_label)})</option>`)
        .join("");
    }
    if (transferModal) transferModal.hidden = false;
  };

  const loadActivity = async () => {
    try {
      const res = await fetch(`${getBasePath()}api/accounts.php?action=activity`);
      const data = await res.json();
      if (!res.ok || !data.ok) return;
      const rows = data.activity || [];
      if (!rows.length) {
        activityList?.replaceChildren();
        if (activityEmpty) activityEmpty.hidden = false;
        return;
      }
      if (activityEmpty) activityEmpty.hidden = true;
      if (activityList) {
        activityList.innerHTML = rows.map((t) => {
          const inbound = t.direction === "in";
          const sign = inbound ? "+" : "−";
          const color = inbound ? "#16a34a" : "#dc2626";
          const sub = [t.account_name, t.type_label].filter(Boolean).map(esc).join(" • ");
          return `
            <div class="settings-list-row" style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:10px 14px;background:#fff;border:1px solid var(--color-line);border-radius:10px;">
              <div style="min-width:0;text-align:left;">
                <div style="font-weight:700;color:var(--color-navy);font-size:0.88rem;">${esc(sub)}</div>
                <div style="font-size:0.75rem;color:var(--color-muted);">${esc(ZipooDates.text(t.notes))}${t.notes ? " • " : ""}${formatDate(t.created_at)}</div>
              </div>
              <strong style="color:${color};white-space:nowrap;">${sign}${fmt(t.amount)}</strong>
            </div>`;
        }).join("");
      }
    } catch { /* offline */ }
  };

  const renderReconciliation = (report = {}) => {
    const checks = Array.isArray(report.checks) ? report.checks : [];
    const needsReview = checks.some((check) => check.status === "review");
    if (reconciliationStatus) {
      reconciliationStatus.textContent = needsReview ? "Review" : "OK";
      reconciliationStatus.className = `stock-count-badge ${needsReview ? "low-stock" : "in-stock"}`;
    }
    if (reconSales) reconSales.textContent = fmt(report.sales_billed);
    if (reconCollected) reconCollected.textContent = fmt(report.sales_collected);
    if (reconDebts) reconDebts.textContent = fmt(report.outstanding_debts);
    if (reconExpenses) reconExpenses.textContent = fmt(report.expenses_paid);
    if (!reconciliationList) return;
    const rows = [
      ...(report.by_type || []).filter((type) => Number(type.billed) || Number(type.collected))
        .map((type) => [`${type.label} (${getSavedLanguage() === "sw" ? "zilizolipwa / mauzo" : "collected / billed"})`, `${fmt(type.collected)} / ${fmt(type.billed)}`]),
      ...(Number(report.paid_without_cash) ? [["Paid from wallet or deposit, less wallet top-ups", report.paid_without_cash]] : []),
      ["Account posted collections", report.account_posted_collections],
      ["Collection difference", report.collection_difference],
      ["Account balance", report.account_balance],
      ["Manual deposits", report.manual_deposits],
      ["Manual withdrawals", report.manual_withdrawals],
    ];
    reconciliationList.innerHTML = `
      <div style="background:#fff;border:1px solid var(--color-line);border-radius:10px;padding:12px 14px;margin-bottom:10px;">
        <div style="font-size:0.78rem;color:var(--color-muted);font-weight:800;text-transform:uppercase;margin-bottom:3px;">${esc(report.label || "This Month")}</div>
        <strong style="display:block;color:var(--color-navy);font-size:0.94rem;">${needsReview ? "Needs review" : "Balanced"}</strong>
      </div>
      ${rows.map(([label, value]) => `
        <div class="settings-list-row" style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:10px 14px;background:#fff;border:1px solid var(--color-line);border-radius:10px;">
          <span style="font-size:0.86rem;color:var(--color-muted);">${esc(label)}</span>
          <strong style="font-size:0.9rem;color:var(--color-navy);white-space:nowrap;">${typeof value === "string" ? value : fmt(value)}</strong>
        </div>
      `).join("")}
      ${checks.map((check) => {
        const review = check.status === "review";
        return `
          <div class="settings-list-row" style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:10px 14px;background:${review ? "#fff7ed" : "#f0fdf4"};border:1px solid ${review ? "#fed7aa" : "#bbf7d0"};border-radius:10px;">
            <span style="font-size:0.86rem;color:var(--color-navy);font-weight:800;">${esc(check.label)}</span>
            <strong style="font-size:0.84rem;color:${review ? "#c2410c" : "#15803d"};white-space:nowrap;">${review ? fmt(check.difference) : "OK"}</strong>
          </div>
        `;
      }).join("")}
    `;
  };

  const loadReconciliation = async () => {
    try {
      const res = await fetch(`${getBasePath()}api/accounts.php?action=reconciliation&period=${encodeURIComponent(reconciliationPeriod)}`);
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not load reconciliation.");
      renderReconciliation(data.report || {});
    } catch (err) {
      await showAppModal("Reconciliation", err.message || "Please try again.");
    }
  };

  // ---- Wiring ----
  document.querySelectorAll("[data-open-accounts-workspace]").forEach((btn) => btn.addEventListener("click", () => openWorkspace(accountsWorkspace, loadAccounts)));
  document.querySelector("[data-accounts-workspace-close]")?.addEventListener("click", () => closeWorkspace(accountsWorkspace));
  document.querySelectorAll("[data-open-activity-workspace]").forEach((btn) => btn.addEventListener("click", () => openWorkspace(activityWorkspace, loadActivity)));
  document.querySelector("[data-activity-workspace-close]")?.addEventListener("click", () => closeWorkspace(activityWorkspace));
  document.querySelectorAll("[data-open-reconciliation-workspace]").forEach((btn) => btn.addEventListener("click", () => openWorkspace(reconciliationWorkspace, loadReconciliation)));
  document.querySelector("[data-reconciliation-workspace-close]")?.addEventListener("click", () => closeWorkspace(reconciliationWorkspace));
  reconciliationPeriods?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-period]");
    if (!btn) return;
    reconciliationPeriod = btn.dataset.period || "month";
    reconciliationPeriods.querySelectorAll("[data-period]").forEach((b) => b.classList.toggle("active", b === btn));
    loadReconciliation();
  });
  document.querySelector("[data-account-detail-close]")?.addEventListener("click", () => closeWorkspace(detailWorkspace));
  document.querySelectorAll("[data-open-create-account]").forEach((btn) => btn.addEventListener("click", () => openAccountForm(null)));
  document.querySelector("[data-account-form-close]")?.addEventListener("click", () => { if (accountFormModal) accountFormModal.hidden = true; });
  document.querySelector("[data-money-close]")?.addEventListener("click", () => { if (moneyModal) moneyModal.hidden = true; });
  document.querySelector("[data-transfer-close]")?.addEventListener("click", () => { if (transferModal) transferModal.hidden = true; });

  accountsList?.addEventListener("click", (e) => {
    const id = e.target.closest("[data-acc-open]")?.dataset.accOpen;
    if (id) openAccountDetail(id);
  });

  // Detail action buttons operate on currentAccount.
  document.querySelector("[data-acc-deposit]")?.addEventListener("click", () => currentAccount && openMoney("deposit", currentAccount));
  document.querySelector("[data-acc-withdraw]")?.addEventListener("click", () => currentAccount && openMoney("withdraw", currentAccount));
  document.querySelector("[data-acc-expense]")?.addEventListener("click", () => currentAccount && openMoney("expense", currentAccount));
  document.querySelector("[data-acc-transfer]")?.addEventListener("click", () => currentAccount && openTransfer(currentAccount));
  document.querySelector("[data-acc-edit]")?.addEventListener("click", () => currentAccount && openAccountForm(currentAccount));
  document.querySelector("[data-acc-setdefault]")?.addEventListener("click", async () => {
    if (!currentAccount) return;
    const body = new FormData(); body.set("action", "set_default"); body.set("account_id", String(currentAccount.id));
    try {
      const res = await fetch(`${getBasePath()}api/accounts.php`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not update.");
      renderAccounts(data.accounts || [], data.summary || null);
      await openAccountDetail(currentAccount.id);
    } catch (err) { await showAppModal("Bank & Cash", err.message || "Please try again."); }
  });
  document.querySelector("[data-acc-delete]")?.addEventListener("click", async () => {
    if (!currentAccount) return;
    const confirmed = await showConfirmModal({ title: "Delete account", message: `Delete "${currentAccount.name}"? Its transaction history will be removed. This cannot be undone.`, confirmLabel: "Delete", danger: true });
    if (!confirmed) return;
    const body = new FormData(); body.set("action", "delete"); body.set("account_id", String(currentAccount.id));
    try {
      const res = await fetch(`${getBasePath()}api/accounts.php`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not delete.");
      renderAccounts(data.accounts || [], data.summary || null);
      closeWorkspace(detailWorkspace);
    } catch (err) { await showAppModal("Bank & Cash", err.message || "Please try again."); }
  });

  accountForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (accountFormError) accountFormError.hidden = true;
    const name = accountForm.elements.name.value.trim();
    if (!name) {
      if (accountFormError) { accountFormError.textContent = "Account name is required."; accountFormError.hidden = false; }
      return;
    }
    if (accountFormSubmit) accountFormSubmit.disabled = true;
    try {
      const id = accountFormId?.value || "";
      const body = new FormData();
      body.set("action", id ? "update" : "create");
      if (id) body.set("account_id", id);
      body.set("name", name);
      body.set("type", accountFormType?.value || "cash");
      body.set("bank_name", accountForm.elements.bank_name.value.trim());
      body.set("account_number", accountForm.elements.account_number.value.trim());
      if (!id) body.set("opening_balance", String(parseFloat(String(accountForm.elements.opening_balance.value).replace(/[^0-9.\-]/g, "")) || 0));
      if (accountFormDefault?.checked) body.set("is_default", "1");
      const res = await fetch(`${getBasePath()}api/accounts.php`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not save account.");
      renderAccounts(data.accounts || [], data.summary || null);
      if (accountFormModal) accountFormModal.hidden = true;
      if (id && currentAccount && String(currentAccount.id) === String(id) && detailWorkspace && !detailWorkspace.hidden) {
        await openAccountDetail(id);
      }
    } catch (err) {
      if (accountFormError) { accountFormError.textContent = err.message || "Could not save account."; accountFormError.hidden = false; }
    } finally {
      if (accountFormSubmit) accountFormSubmit.disabled = false;
    }
  });

  moneyForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (moneyError) moneyError.hidden = true;
    const amount = parseFloat(String(moneyForm.elements.amount.value).replace(/[^0-9.\-]/g, "")) || 0;
    if (amount <= 0) {
      if (moneyError) { moneyError.textContent = "Enter an amount greater than zero."; moneyError.hidden = false; }
      return;
    }
    if (moneySubmit) moneySubmit.disabled = true;
    try {
      const body = new FormData();
      body.set("action", moneyAction?.value || "deposit");
      body.set("account_id", moneyAccountId?.value || "");
      body.set("amount", String(amount));
      body.set("notes", moneyForm.elements.notes.value.trim());
      const res = await fetch(`${getBasePath()}api/accounts.php`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not record transaction.");
      renderAccounts(data.accounts || [], data.summary || null);
      if (moneyModal) moneyModal.hidden = true;
      if (currentAccount) await openAccountDetail(currentAccount.id);
    } catch (err) {
      if (moneyError) { moneyError.textContent = err.message || "Could not record transaction."; moneyError.hidden = false; }
    } finally {
      if (moneySubmit) moneySubmit.disabled = false;
    }
  });

  transferForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (transferError) transferError.hidden = true;
    const toId = transferTo?.value || "";
    const amount = parseFloat(String(transferForm.elements.amount.value).replace(/[^0-9.\-]/g, "")) || 0;
    if (!toId) {
      if (transferError) { transferError.textContent = "Choose an account to transfer to."; transferError.hidden = false; }
      return;
    }
    if (amount <= 0) {
      if (transferError) { transferError.textContent = "Enter an amount greater than zero."; transferError.hidden = false; }
      return;
    }
    if (transferSubmit) transferSubmit.disabled = true;
    try {
      const body = new FormData();
      body.set("action", "transfer");
      body.set("account_id", transferFromId?.value || "");
      body.set("to_account_id", toId);
      body.set("amount", String(amount));
      body.set("notes", transferForm.elements.notes.value.trim());
      const res = await fetch(`${getBasePath()}api/accounts.php`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not complete transfer.");
      renderAccounts(data.accounts || [], data.summary || null);
      if (transferModal) transferModal.hidden = true;
      if (currentAccount) await openAccountDetail(currentAccount.id);
    } catch (err) {
      if (transferError) { transferError.textContent = err.message || "Could not complete transfer."; transferError.hidden = false; }
    } finally {
      if (transferSubmit) transferSubmit.disabled = false;
    }
  });

  // ---- Init ----
  loadAccounts();
};

const setupExpensesPage = () => {
  const page = document.querySelector("[data-expenses-page]");
  if (!page) return;

  const currency = getStoredBusinessState().selectedBusiness?.currency || "TZS";
  const fmt = (a) => `${(Number(a) || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })} ${currency}`;
  const fmtPayroll = (a) => `${currency} ${(Number(a) || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (v) => parseFloat(String(v ?? "").replace(/[^0-9.\-]/g, "")) || 0;
  const parseDate = (value) => {
    const date = new Date(String(value || "").replace(" ", "T"));
    return isNaN(date.getTime()) ? null : date;
  };
  const formatDate = (value) => {
    const date = parseDate(value);
    return date ? ZipooDates.day(date) : "";
  };

  const todayValue = document.querySelector("[data-expenses-today]");
  const monthValue = document.querySelector("[data-expenses-month]");
  const countValue = document.querySelector("[data-expenses-count]");
  const accountValue = document.querySelector("[data-expenses-account]");
  const workspace = document.querySelector("[data-expenses-workspace]");
  const openWorkspace = document.querySelector("[data-open-expenses-workspace]");
  const workspaceBack = document.querySelector("[data-expenses-workspace-back]");
  const workspaceTitle = document.querySelector("[data-expenses-workspace-title]");
  const workspaceSubtitle = document.querySelector("[data-expenses-workspace-subtitle]");
  const countBadge = document.querySelector("[data-expenses-count-badge]");
  const totalBadge = document.querySelector("[data-expenses-total-badge]");
  const list = document.querySelector("[data-expenses-list]");
  const empty = document.querySelector("[data-expenses-empty]");
  const modal = document.querySelector("[data-expense-modal]");
  const form = document.querySelector("[data-expense-form]");
  const accountSelect = document.querySelector("[data-expense-account]");
  const categorySelect = document.querySelector("[data-expense-category]");
  const error = document.querySelector("[data-expense-error]");
  const submit = document.querySelector("[data-expense-submit]");
  const categoryForm = document.querySelector("[data-expense-category-form]");
  const categoryList = document.querySelector("[data-expense-categories-list]");
  const categoryError = document.querySelector("[data-expense-category-error]");
  const categorySubmit = document.querySelector("[data-expense-category-submit]");
  const payrollMonth = document.querySelector("[data-payroll-month]");
  const payrollAccount = document.querySelector("[data-payroll-account]");
  const payrollPrepare = document.querySelector("[data-payroll-prepare]");
  const payrollSummary = document.querySelector("[data-payroll-summary]");
  const payrollList = document.querySelector("[data-payroll-list]");
  const payrollError = document.querySelector("[data-payroll-error]");
  const payrollPay = document.querySelector("[data-payroll-pay]");
  const exportBar = document.querySelector("[data-expenses-export-bar]");
  const exportTitle = document.querySelector("[data-expenses-export-title]");
  const exportSub = document.querySelector("[data-expenses-export-sub]");
  const exportExcelBtn = document.querySelector('[data-expenses-export="excel"]');
  const exportPdfBtn = document.querySelector('[data-expenses-export="pdf"]');
  const exportEmailToggleBtn = document.querySelector('[data-expenses-export="email-toggle"]');
  const exportEmailPanel = document.querySelector("[data-expenses-email-panel]");
  const exportEmailInput = document.querySelector("[data-expenses-email-input]");
  const exportEmailSendBtn = document.querySelector("[data-expenses-email-send]");
  const exportEmailStatus = document.querySelector("[data-expenses-email-status]");

  // Payroll Workspace selectors
  const openPayrollWorkspace = document.querySelector("[data-open-payroll-workspace]");
  const payrollWorkspace = document.querySelector("[data-payroll-workspace]");
  const payrollWorkspaceBack = document.querySelector("[data-payroll-workspace-back]");
  const payrollWorkspaceSubtitle = document.querySelector("[data-payroll-workspace-subtitle]");
  const payrollCountBadge = document.querySelector("[data-payroll-count-badge]");
  const payrollTotalBadge = document.querySelector("[data-payroll-total-badge]");
  const payrollExportExcelBtn = document.querySelector('[data-payroll-export="excel"]');
  const payrollExportPdfBtn = document.querySelector('[data-payroll-export="pdf"]');
  const payrollExportEmailToggleBtn = document.querySelector('[data-payroll-export="email-toggle"]');
  const payrollEmailPanel = document.querySelector("[data-payroll-email-panel]");
  const payrollEmailInput = document.querySelector("[data-payroll-email-input]");
  const payrollEmailSendBtn = document.querySelector("[data-payroll-email-send]");
  const payrollEmailStatus = document.querySelector("[data-payroll-email-status]");

  // Categories Workspace selectors
  const openCategoriesWorkspace = document.querySelector("[data-open-categories-workspace]");
  const categoriesWorkspace = document.querySelector("[data-categories-workspace]");
  const categoriesWorkspaceBack = document.querySelector("[data-categories-workspace-back]");
  const categoriesWorkspaceSubtitle = document.querySelector("[data-categories-workspace-subtitle]");
  const categoriesCountBadge = document.querySelector("[data-categories-count-badge]");
  const categoriesTotalBadge = document.querySelector("[data-categories-total-badge]");
  const categoriesExportExcelBtn = document.querySelector('[data-categories-export="excel"]');
  const categoriesExportPdfBtn = document.querySelector('[data-categories-export="pdf"]');
  const categoriesExportEmailToggleBtn = document.querySelector('[data-categories-export="email-toggle"]');
  const categoriesEmailPanel = document.querySelector("[data-categories-email-panel]");
  const categoriesEmailInput = document.querySelector("[data-categories-email-input]");
  const categoriesEmailSendBtn = document.querySelector("[data-categories-email-send]");
  const categoriesEmailStatus = document.querySelector("[data-categories-email-status]");

  let accounts = [];
  let categories = [];
  let payrollRun = null;
  let expenseRows = [];
  let expenseView = { level: "years", year: "", month: "", date: "" };
  let categoryView = { level: "categories", categoryId: "", year: "", month: "", date: "" };

  const setText = (el, value) => {
    if (el) el.textContent = value;
  };

  attachThousandsFormatting(form?.elements.amount);

  const loadAccounts = async () => {
    const res = await fetch(`${getBasePath()}api/accounts.php`);
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.message || "Could not load accounts.");
    accounts = data.accounts || [];
    const defaultAccount = accounts.find((account) => account.is_default) || accounts[0] || null;
    setText(accountValue, defaultAccount ? defaultAccount.name : "-");
    if (accountSelect) {
      accountSelect.innerHTML = accounts.map((account) => {
        const selected = defaultAccount && String(account.id) === String(defaultAccount.id) ? " selected" : "";
        return `<option value="${account.id}"${selected}>${esc(account.name)} (${esc(account.type_label)})</option>`;
      }).join("");
    }
    if (payrollAccount) {
      payrollAccount.innerHTML = accounts.map((account) => {
        const selected = defaultAccount && String(account.id) === String(defaultAccount.id) ? " selected" : "";
        return `<option value="${account.id}"${selected}>${esc(account.name)} (${fmtPayroll(account.balance)})</option>`;
      }).join("");
    }
  };

  const renderCategories = (rows) => {
    categories = rows || [];
    const activeCategories = categories.filter((category) => category.status === "active");
    if (categorySelect) {
      categorySelect.innerHTML = activeCategories.map((category) => (
        `<option value="${category.id}">${esc(category.name)}</option>`
      )).join("");
    }

    if (categoriesCountBadge) {
      categoriesCountBadge.textContent = `${categories.length} categor${categories.length === 1 ? "y" : "ies"}`;
    }
    renderCategoryDrilldown();
  };

  const categoryRows = (categoryId) => expenseRows.filter((row) => String(row.expense_category_id || 0) === String(categoryId));

  const renderCategoryDrilldown = () => {
    if (!categoryList) return;

    const currentCategory = categories.find((category) => String(category.id) === String(categoryView.categoryId));
    if (categoryView.level !== "categories" && !currentCategory) {
      categoryView = { level: "categories", categoryId: "", year: "", month: "", date: "" };
    }

    if (categoryView.level === "categories") {
      if (categoriesWorkspaceSubtitle) {
        categoriesWorkspaceSubtitle.textContent = `${categories.length} total categories`;
      }
      categoryList.innerHTML = categories.map((category) => {
        const rows = categoryRows(category.id);
        const used = Number(category.used_count) || rows.length || 0;
        const isActive = category.status === "active";
        const statusText = isActive ? "Active" : "Inactive";
        return `
          <div class="expense-category-row${isActive ? "" : " inactive"}" data-expense-category-row="${category.id}">
            <span class="expense-category-info">
              <strong>${esc(category.name)}</strong>
              <small>${statusText} • ${used} expense${used === 1 ? "" : "s"}</small>
            </span>
            <div class="expense-category-meta-wrap">
              <span class="expense-category-actions">
                <button class="btn btn-outline btn-sm icon-only" type="button" data-expense-category-status="${category.id}" data-status="${isActive ? "inactive" : "active"}" aria-label="${isActive ? "Deactivate category" : "Activate category"}" title="${isActive ? "Deactivate" : "Activate"}">${svgMarkup(isActive ? "eye" : "check", { size: 14 })}</button>
                <button class="btn btn-danger-outline btn-sm icon-only" type="button" data-expense-category-delete="${category.id}" aria-label="Delete category" title="Delete"${used > 0 ? " disabled" : ""}>${svgMarkup("close", { size: 14 })}</button>
              </span>
              <span class="expense-view-chevron" aria-hidden="true">${chevron}</span>
            </div>
          </div>`;
      }).join("");
      return;
    }

    const rows = categoryRows(categoryView.categoryId);
    if (categoryView.level === "years") {
      if (categoriesWorkspaceSubtitle) {
        categoriesWorkspaceSubtitle.textContent = `${currentCategory.name} • ${rows.length} expense${rows.length === 1 ? "" : "s"}`;
      }
      const years = Object.values(groupedTotals(rows, (row) => String(row.created_at || "").slice(0, 4))).sort((a, b) => b.key.localeCompare(a.key));
      categoryList.innerHTML = years.map((year) => `
        <button class="settings-accordion-link stock-hub-row expense-group-row" type="button" data-category-year="${year.key}">
          <span class="stock-hub-label expense-group-info">
            <strong>${esc(year.key)}</strong>
            <small>${year.count} expense${year.count === 1 ? "" : "s"}</small>
          </span>
          <span class="stock-summary-meta expense-group-meta"><strong class="expense-right-total">${fmt(year.total)}</strong><span class="expense-view-chevron" aria-hidden="true">${chevron}</span></span>
        </button>`).join("") || '<div class="expenses-empty"><strong>No expenses yet</strong><p>This category has no recorded expenses.</p></div>';
      return;
    }

    if (categoryView.level === "months") {
      const yearRows = rows.filter((row) => String(row.created_at || "").slice(0, 4) === categoryView.year);
      if (categoriesWorkspaceSubtitle) categoriesWorkspaceSubtitle.textContent = `${currentCategory.name} • ${categoryView.year}`;
      const months = Object.values(groupedTotals(yearRows, (row) => String(row.created_at || "").slice(0, 7))).sort((a, b) => b.key.localeCompare(a.key));
      categoryList.innerHTML = months.map((month) => `
        <button class="settings-accordion-link stock-hub-row expense-group-row" type="button" data-category-month="${month.key}">
          <span class="stock-hub-label expense-group-info">
            <strong>${esc(monthLabel(month.key))}</strong>
            <small>${month.count} expense${month.count === 1 ? "" : "s"}</small>
          </span>
          <span class="stock-summary-meta expense-group-meta"><strong class="expense-right-total">${fmt(month.total)}</strong><span class="expense-view-chevron" aria-hidden="true">${chevron}</span></span>
        </button>`).join("");
      return;
    }

    if (categoryView.level === "days") {
      const monthRows = rows.filter((row) => String(row.created_at || "").slice(0, 7) === categoryView.month);
      if (categoriesWorkspaceSubtitle) categoriesWorkspaceSubtitle.textContent = `${currentCategory.name} • ${monthLabel(categoryView.month)}`;
      const days = Object.values(groupedTotals(monthRows, (row) => String(row.created_at || "").slice(0, 10))).sort((a, b) => b.key.localeCompare(a.key));
      categoryList.innerHTML = days.map((day) => `
        <button class="settings-accordion-link stock-hub-row expense-group-row" type="button" data-category-date="${day.key}">
          <span class="stock-hub-label expense-group-info">
            <strong>${esc(dateLabel(day.key))}</strong>
            <small>${day.count} expense${day.count === 1 ? "" : "s"}</small>
          </span>
          <span class="stock-summary-meta expense-group-meta"><strong class="expense-right-total">${fmt(day.total)}</strong><span class="expense-view-chevron" aria-hidden="true">${chevron}</span></span>
        </button>`).join("");
      return;
    }

    const dayRows = rows.filter((row) => String(row.created_at || "").slice(0, 10) === categoryView.date);
    if (categoriesWorkspaceSubtitle) categoriesWorkspaceSubtitle.textContent = `${currentCategory.name} • ${dateLabel(categoryView.date)}`;
    categoryList.innerHTML = dayRows.map((row) => {
      const title = row.notes || "Expense";
      const acc = row.account_name || "Default Account";
      const dateObj = parseDate(row.created_at);
      const timeStr = dateObj ? dateObj.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) : "";
      return `
        <div class="expense-item-row">
          <div class="expense-item-main">
            <strong class="expense-item-title">${esc(title)}</strong>
            <div class="expense-item-tags">
              <span class="expense-item-account">${esc(acc)}</span>
              ${timeStr ? `<span class="expense-item-time">${esc(timeStr)}</span>` : ""}
            </div>
          </div>
          <div class="expense-item-amount"><b>${fmt(row.amount)}</b></div>
        </div>`;
    }).join("");
  };

  const loadCategories = async () => {
    const res = await fetch(`${getBasePath()}api/accounts.php?action=expense_categories`);
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.message || "Could not load categories.");
    renderCategories(data.categories || []);
  };

  const currentPayrollMonth = () => payrollMonth?.value || new Date().toISOString().slice(0, 7);

  const renderPayroll = (data) => {
    payrollRun = data.run || null;
    const items = data.items || [];
    const summary = data.summary || {};
    const totalAmount = num(summary.total || 0);
    const staffCount = Number(summary.staff_count || (payrollRun ? items.length : 0)) || 0;

    if (payrollCountBadge) {
      payrollCountBadge.textContent = fmtPayroll(totalAmount);
    }
    if (payrollTotalBadge) {
      payrollTotalBadge.textContent = fmtPayroll(totalAmount);
    }
    if (payrollWorkspaceSubtitle) {
      payrollWorkspaceSubtitle.textContent = `${monthLabel(currentPayrollMonth())} • Total: ${fmtPayroll(totalAmount)}`;
    }

    if (payrollSummary) {
      payrollSummary.hidden = !payrollRun;
      payrollSummary.innerHTML = payrollRun ? `
        <div class="payroll-summary-card total">
          <span class="kpi-sublabel">Total</span>
          <strong class="kpi-subval">${fmtPayroll(totalAmount)}</strong>
        </div>
        <div class="payroll-summary-card paid">
          <span class="kpi-sublabel">Paid</span>
          <strong class="kpi-subval">${fmtPayroll(summary.paid || 0)}</strong>
        </div>
        <div class="payroll-summary-card pending">
          <span class="kpi-sublabel">Pending</span>
          <strong class="kpi-subval">${fmtPayroll(summary.pending || 0)}</strong>
        </div>
      ` : "";
    }
    if (payrollPay) {
      payrollPay.hidden = !payrollRun || !items.some((item) => item.status !== "paid" && num(item.salary_amount) > 0);
    }
    if (!payrollRun) {
      if (payrollList) payrollList.innerHTML = '<div class="expenses-empty"><strong>No payroll prepared</strong><p>Choose a month and prepare payroll to load staff salaries.</p></div>';
      return;
    }
    if (!items.length) {
      if (payrollList) payrollList.innerHTML = '<div class="expenses-empty"><strong>No active staff</strong><p>Add staff users first, then prepare payroll again.</p></div>';
      return;
    }
    if (payrollList) {
      payrollList.innerHTML = items.map((item) => {
        const paid = item.status === "paid";
        const salary = num(item.salary_amount);
        return `
          <div class="payroll-row${paid ? " paid" : ""}" data-payroll-item="${item.id}">
            <button class="payroll-row-main" type="button" data-payroll-toggle="${item.id}" aria-expanded="false">
              <span class="payroll-row-info">
                <strong>${esc(item.staff_name)}</strong>
                <small>
                  ${esc(item.role || "staff")}
                  <span class="payroll-status-pill ${paid ? "paid" : "pending"}">${paid ? "Paid" : "Pending"}</span>
                </small>
              </span>
              <strong class="payroll-row-display-amount">${fmtPayroll(salary)}</strong>
            </button>
            <div class="payroll-row-editor" hidden data-payroll-editor>
              <p>${paid ? "This salary has already been paid." : "If this staff salary has issues, correct the amount here before paying payroll."}</p>
              <div class="payroll-row-amount-wrap">
                <span class="payroll-currency-prefix">${esc(currency)}</span>
                <input class="payroll-row-amount-input" type="text" inputmode="numeric" value="${salary.toLocaleString()}" data-payroll-amount ${paid ? "disabled" : ""}>
                <button class="btn btn-outline btn-sm" type="button" data-payroll-save="${item.id}" ${paid ? "disabled" : ""}>Save</button>
              </div>
            </div>
          </div>`;
      }).join("");
      payrollList.querySelectorAll("[data-payroll-amount]").forEach(attachThousandsFormatting);
    }
  };

  const loadPayroll = async () => {
    if (!payrollMonth) return;
    const res = await fetch(`${getBasePath()}api/accounts.php?action=payroll&month=${encodeURIComponent(currentPayrollMonth())}`);
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.message || "Could not load payroll.");
    renderPayroll(data);
  };

  const monthLabel = (key) => {
    const parts = String(key || "").split("-");
    if (parts.length >= 2) {
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString(undefined, { month: "long", year: "numeric" });
      }
    }
    const date = new Date(`${key}-01T00:00:00`);
    return isNaN(date.getTime()) ? key : date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  };

  const dateLabel = (key) => {
    const parts = String(key || "").split("-");
    if (parts.length === 3) {
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      if (!isNaN(d.getTime())) {
        return `${d.toLocaleDateString(undefined, { weekday: "short" })} ${ZipooDates.day(d)}`;
      }
    }
    const date = new Date(`${key}T00:00:00`);
    return isNaN(date.getTime()) ? key : `${date.toLocaleDateString(undefined, { weekday: "short" })} ${ZipooDates.day(date)}`;
  };

  const chevron = '<svg viewBox="0 0 512 512" aria-hidden="true"><path d="M184 112l144 144-144 144" /></svg>';

  const groupedTotals = (rows, keyFn) => rows.reduce((acc, row) => {
    const key = keyFn(row);
    if (!key) return acc;
    if (!acc[key]) acc[key] = { key, total: 0, count: 0, rows: [] };
    acc[key].total += num(row.amount);
    acc[key].count += 1;
    acc[key].rows.push(row);
    return acc;
  }, {});

  const renderExpenses = (rows) => {
    expenseRows = rows.filter((row) => row.type === "expense");
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const monthKey = todayKey.slice(0, 7);
    const todayTotal = expenseRows.reduce((sum, row) => {
      const key = String(row.created_at || "").slice(0, 10);
      return key === todayKey ? sum + num(row.amount) : sum;
    }, 0);
    const monthTotal = expenseRows.reduce((sum, row) => {
      const key = String(row.created_at || "").slice(0, 7);
      return key === monthKey ? sum + num(row.amount) : sum;
    }, 0);

    setText(todayValue, fmt(todayTotal));
    setText(monthValue, fmt(monthTotal));
    setText(countValue, String(expenseRows.length));
    const grandTotal = expenseRows.reduce((sum, row) => sum + num(row.amount), 0);
    if (countBadge) {
      countBadge.textContent = `${expenseRows.length} expense${expenseRows.length === 1 ? "" : "s"}`;
    }
    if (totalBadge) {
      totalBadge.textContent = fmt(grandTotal);
    }

    if (!expenseRows.length) {
      list?.replaceChildren();
      if (empty) empty.hidden = false;
      if (exportBar) exportBar.hidden = true;
      setText(workspaceTitle, "Expenses");
      if (workspaceSubtitle) workspaceSubtitle.hidden = true;
      return;
    }

    if (empty) empty.hidden = true;
    renderExpenseDrilldown();
  };

  const updateExportBar = () => {
    if (!exportBar) return;
    if (!expenseRows.length) {
      exportBar.hidden = true;
      return;
    }
    exportBar.hidden = false;
    if (exportEmailPanel) exportEmailPanel.hidden = true;
    if (exportEmailStatus) exportEmailStatus.hidden = true;
    if (exportEmailToggleBtn) exportEmailToggleBtn.classList.remove("active");

    if (expenseView.level === "years") {
      setText(exportTitle, "Export Expenses: All Years");
      setText(exportSub, "Summary report of all years");
    } else if (expenseView.level === "months") {
      setText(exportTitle, `Export Expenses: Year ${expenseView.year}`);
      setText(exportSub, "Monthly breakdown report");
    } else if (expenseView.level === "days") {
      setText(exportTitle, `Export Expenses: ${monthLabel(expenseView.month)}`);
      setText(exportSub, "Daily breakdown report");
    } else {
      setText(exportTitle, `Export Expenses: ${dateLabel(expenseView.date)}`);
      setText(exportSub, "Detailed itemized transactions report");
    }
  };

  const renderExpenseDrilldown = () => {
    if (!list) return;

    if (!expenseRows.length) {
      list.replaceChildren();
      if (empty) empty.hidden = false;
      if (exportBar) exportBar.hidden = true;
      setText(workspaceTitle, "Expenses");
      if (workspaceSubtitle) workspaceSubtitle.hidden = true;
      return;
    }
    if (empty) empty.hidden = true;

    // Validate states
    if (expenseView.level === "months" && !expenseRows.some((row) => String(row.created_at || "").slice(0, 4) === expenseView.year)) {
      expenseView = { level: "years", year: "", month: "", date: "" };
    }
    if (expenseView.level === "days" && !expenseRows.some((row) => String(row.created_at || "").slice(0, 7) === expenseView.month)) {
      expenseView = { level: "years", year: "", month: "", date: "" };
    }
    if (expenseView.level === "items" && !expenseRows.some((row) => String(row.created_at || "").slice(0, 10) === expenseView.date)) {
      expenseView = { level: "years", year: "", month: "", date: "" };
    }

    updateExportBar();

    // LEVEL 1: YEARS
    if (expenseView.level === "years") {
      const grandTotal = expenseRows.reduce((sum, r) => sum + num(r.amount), 0);
      setText(workspaceTitle, "Expenses");
      if (workspaceSubtitle) {
        workspaceSubtitle.textContent = `${expenseRows.length} expense${expenseRows.length === 1 ? "" : "s"} • Total: ${fmt(grandTotal)}`;
        workspaceSubtitle.hidden = false;
      }
      const years = Object.values(groupedTotals(expenseRows, (row) => String(row.created_at || "").slice(0, 4)))
        .sort((a, b) => b.key.localeCompare(a.key));
      list.innerHTML = years.map((y) => `
        <button class="settings-accordion-link stock-hub-row expense-group-row" type="button" data-expense-year="${y.key}">
          <span class="stock-hub-label expense-group-info">
            <strong>${esc(y.key)}</strong>
            <small>${y.count} expense${y.count === 1 ? "" : "s"} • Total: ${fmt(y.total)}</small>
          </span>
          <span class="stock-summary-meta expense-group-meta">
            <span class="expense-view-chevron" aria-hidden="true">${chevron}</span>
          </span>
        </button>`).join("");
      return;
    }

    // LEVEL 2: MONTHS (in selected year)
    if (expenseView.level === "months") {
      const yearRows = expenseRows.filter((row) => String(row.created_at || "").slice(0, 4) === expenseView.year);
      const yearTotal = yearRows.reduce((sum, r) => sum + num(r.amount), 0);
      setText(workspaceTitle, expenseView.year);
      if (workspaceSubtitle) {
        workspaceSubtitle.textContent = `${yearRows.length} expense${yearRows.length === 1 ? "" : "s"} • Total: ${fmt(yearTotal)}`;
        workspaceSubtitle.hidden = false;
      }
      const months = Object.values(groupedTotals(yearRows, (row) => String(row.created_at || "").slice(0, 7)))
        .sort((a, b) => b.key.localeCompare(a.key));
      list.innerHTML = months.map((m) => `
        <button class="settings-accordion-link stock-hub-row expense-group-row" type="button" data-expense-month="${m.key}">
          <span class="stock-hub-label expense-group-info">
            <strong>${esc(monthLabel(m.key))}</strong>
            <small>${m.count} expense${m.count === 1 ? "" : "s"} • Total: ${fmt(m.total)}</small>
          </span>
          <span class="stock-summary-meta expense-group-meta">
            <span class="expense-view-chevron" aria-hidden="true">${chevron}</span>
          </span>
        </button>`).join("");
      return;
    }

    // LEVEL 3: DAYS (in selected month)
    if (expenseView.level === "days") {
      const monthRows = expenseRows.filter((row) => String(row.created_at || "").slice(0, 7) === expenseView.month);
      const monthTotal = monthRows.reduce((sum, r) => sum + num(r.amount), 0);
      setText(workspaceTitle, monthLabel(expenseView.month));
      if (workspaceSubtitle) {
        workspaceSubtitle.textContent = `${monthRows.length} expense${monthRows.length === 1 ? "" : "s"} • Total: ${fmt(monthTotal)}`;
        workspaceSubtitle.hidden = false;
      }
      const days = Object.values(groupedTotals(monthRows, (row) => String(row.created_at || "").slice(0, 10)))
        .sort((a, b) => b.key.localeCompare(a.key));
      list.innerHTML = days.map((d) => `
        <button class="settings-accordion-link stock-hub-row expense-group-row" type="button" data-expense-date="${d.key}">
          <span class="stock-hub-label expense-group-info">
            <strong>${esc(dateLabel(d.key))}</strong>
            <small>${d.count} expense${d.count === 1 ? "" : "s"} • Total: ${fmt(d.total)}</small>
          </span>
          <span class="stock-summary-meta expense-group-meta">
            <span class="expense-view-chevron" aria-hidden="true">${chevron}</span>
          </span>
        </button>`).join("");
      return;
    }

    // LEVEL 4: DETAILS EXPENSES (on selected day)
    const dayRows = expenseRows.filter((row) => String(row.created_at || "").slice(0, 10) === expenseView.date);
    const dayTotal = dayRows.reduce((sum, r) => sum + num(r.amount), 0);
    setText(workspaceTitle, dateLabel(expenseView.date));
    if (workspaceSubtitle) {
      workspaceSubtitle.textContent = `${dayRows.length} expense${dayRows.length === 1 ? "" : "s"} • Total: ${fmt(dayTotal)}`;
      workspaceSubtitle.hidden = false;
    }
    list.innerHTML = dayRows.map((row) => {
      const title = row.notes || "Expense";
      const cat = row.category_name || "Uncategorized";
      const acc = row.account_name || "Default Account";
      const dateObj = parseDate(row.created_at);
      const timeStr = dateObj ? dateObj.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) : "";
      return `
        <div class="expense-item-row">
          <div class="expense-item-main">
            <strong class="expense-item-title">${esc(title)}</strong>
            <div class="expense-item-tags">
              <span class="expense-item-category">${esc(cat)}</span>
              <span class="expense-item-account">${esc(acc)}</span>
              ${timeStr ? `<span class="expense-item-time">${esc(timeStr)}</span>` : ""}
            </div>
          </div>
          <div class="expense-item-amount">
            <b>${fmt(row.amount)}</b>
          </div>
        </div>`;
    }).join("");
  };

  const loadExpenses = async () => {
    try {
      await Promise.allSettled([loadAccounts(), loadCategories(), loadPayroll()]);
      const res = await fetch(`${getBasePath()}api/accounts.php?action=expenses`);
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not load expenses.");
      renderExpenses(data.expenses || []);
      fitAmounts(page);
    } catch {
      if (empty && !expenseRows.length) empty.hidden = false;
    }
  };

  const openModal = async () => {
    if (!form) return;
    form.reset();
    if (error) error.hidden = true;
    if (!accounts.length) {
      try { await loadAccounts(); } catch { /* handled on submit */ }
    }
    if (!categories.length) {
      try { await loadCategories(); } catch { /* handled on submit */ }
    }
    if (modal) modal.hidden = false;
  };

  openWorkspace?.addEventListener("click", () => {
    expenseView = { level: "years", year: "", month: "", date: "" };
    renderExpenseDrilldown();
    if (workspace) workspace.hidden = false;
  });

  workspaceBack?.addEventListener("click", () => {
    if (expenseView.level === "items") {
      expenseView = { level: "days", year: expenseView.year, month: expenseView.month, date: "" };
      renderExpenseDrilldown();
    } else if (expenseView.level === "days") {
      expenseView = { level: "months", year: expenseView.year, month: "", date: "" };
      renderExpenseDrilldown();
    } else if (expenseView.level === "months") {
      expenseView = { level: "years", year: "", month: "", date: "" };
      renderExpenseDrilldown();
    } else {
      if (workspace) workspace.hidden = true;
    }
  });

  exportExcelBtn?.addEventListener("click", () => {
    const url = `${getBasePath()}api/accounts.php?action=export_expenses_excel&level=${encodeURIComponent(expenseView.level)}&year=${encodeURIComponent(expenseView.year)}&month=${encodeURIComponent(expenseView.month)}&date=${encodeURIComponent(expenseView.date)}`;
    window.location.href = url;
  });

  exportPdfBtn?.addEventListener("click", () => {
    const url = `${getBasePath()}api/accounts.php?action=export_expenses_pdf&level=${encodeURIComponent(expenseView.level)}&year=${encodeURIComponent(expenseView.year)}&month=${encodeURIComponent(expenseView.month)}&date=${encodeURIComponent(expenseView.date)}`;
    window.open(url, "_blank");
  });

  exportEmailToggleBtn?.addEventListener("click", () => {
    if (!exportEmailPanel) return;
    const isHidden = exportEmailPanel.hidden;
    exportEmailPanel.hidden = !isHidden;
    exportEmailToggleBtn.classList.toggle("active", !exportEmailPanel.hidden);
    if (!exportEmailPanel.hidden && exportEmailInput) {
      exportEmailInput.focus();
    }
  });

  exportEmailSendBtn?.addEventListener("click", async () => {
    const recipient = exportEmailInput?.value?.trim();
    if (!recipient || !recipient.includes("@")) {
      if (exportEmailStatus) {
        exportEmailStatus.textContent = "Please enter a valid recipient email address.";
        exportEmailStatus.style.color = "#dc2626";
        exportEmailStatus.hidden = false;
      }
      return;
    }
    if (exportEmailStatus) {
      exportEmailStatus.textContent = "Sending PDF report via email...";
      exportEmailStatus.style.color = "var(--color-blue)";
      exportEmailStatus.hidden = false;
    }
    exportEmailSendBtn.disabled = true;
    try {
      const b = new FormData();
      b.set("action", "email_expenses_pdf");
      b.set("level", expenseView.level);
      b.set("year", expenseView.year);
      b.set("month", expenseView.month);
      b.set("date", expenseView.date);
      b.set("recipient_email", recipient);
      const res = await fetch(`${getBasePath()}api/accounts.php`, { method: "POST", body: b });
      const d = await res.json();
      if (!res.ok || !d.ok) throw new Error(d.message || "Failed to send email.");
      if (exportEmailStatus) {
        exportEmailStatus.textContent = d.message || "Report sent successfully!";
        exportEmailStatus.style.color = "#16a34a";
      }
    } catch (err) {
      if (exportEmailStatus) {
        exportEmailStatus.textContent = err.message || "Failed to send email.";
        exportEmailStatus.style.color = "#dc2626";
      }
    } finally {
      exportEmailSendBtn.disabled = false;
    }
  });

  document.querySelectorAll("[data-expense-open]").forEach((button) => {
    button.addEventListener("click", openModal);
  });
  document.querySelector("[data-expense-close]")?.addEventListener("click", () => {
    if (modal) modal.hidden = true;
  });

  list?.addEventListener("click", (event) => {
    const yearBtn = event.target.closest("[data-expense-year]");
    const monthBtn = event.target.closest("[data-expense-month]");
    const dateBtn = event.target.closest("[data-expense-date]");
    if (yearBtn) {
      const year = yearBtn.dataset.expenseYear;
      expenseView = { level: "months", year, month: "", date: "" };
      renderExpenseDrilldown();
    } else if (monthBtn) {
      const month = monthBtn.dataset.expenseMonth;
      const year = month.slice(0, 4);
      expenseView = { level: "days", year, month, date: "" };
      renderExpenseDrilldown();
    } else if (dateBtn) {
      const date = dateBtn.dataset.expenseDate;
      const month = date.slice(0, 7);
      const year = date.slice(0, 4);
      expenseView = { level: "items", year, month, date };
      renderExpenseDrilldown();
    }
  });

  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (error) error.hidden = true;
    const amount = num(form.elements.amount.value);
    if (!accountSelect?.value) {
      if (error) { error.textContent = "Choose an account."; error.hidden = false; }
      return;
    }
    if (!categorySelect?.value) {
      if (error) { error.textContent = "Choose an expense category."; error.hidden = false; }
      return;
    }
    if (amount <= 0) {
      if (error) { error.textContent = "Enter an amount greater than zero."; error.hidden = false; }
      return;
    }

    if (submit) submit.disabled = true;
    try {
      const body = new FormData();
      body.set("action", "expense");
      body.set("account_id", accountSelect.value);
      body.set("category_id", categorySelect.value);
      body.set("amount", String(amount));
      body.set("notes", form.elements.notes.value.trim());
      const res = await fetch(`${getBasePath()}api/accounts.php`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not save expense.");
      if (modal) modal.hidden = true;
      await loadExpenses();
    } catch (err) {
      if (error) { error.textContent = err.message || "Could not save expense."; error.hidden = false; }
    } finally {
      if (submit) submit.disabled = false;
    }
  });

  categoryForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (categoryError) categoryError.hidden = true;
    const name = categoryForm.elements.name.value.trim();
    if (!name) {
      if (categoryError) { categoryError.textContent = "Category name is required."; categoryError.hidden = false; }
      return;
    }
    if (categorySubmit) categorySubmit.disabled = true;
    try {
      const body = new FormData();
      body.set("action", "create_expense_category");
      body.set("name", name);
      const res = await fetch(`${getBasePath()}api/accounts.php`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not add category.");
      categoryForm.reset();
      renderCategories(data.categories || []);
    } catch (err) {
      if (categoryError) { categoryError.textContent = err.message || "Could not add category."; categoryError.hidden = false; }
    } finally {
      if (categorySubmit) categorySubmit.disabled = false;
    }
  });

  categoryList?.addEventListener("click", async (event) => {
    const statusButton = event.target.closest("[data-expense-category-status]");
    const deleteButton = event.target.closest("[data-expense-category-delete]");
    const categoryRow = event.target.closest("[data-expense-category-row]");
    const categoryYear = event.target.closest("[data-category-year]")?.dataset.categoryYear;
    const categoryMonth = event.target.closest("[data-category-month]")?.dataset.categoryMonth;
    const categoryDate = event.target.closest("[data-category-date]")?.dataset.categoryDate;
    if (!statusButton && !deleteButton) {
      if (categoryRow) {
        categoryView = { level: "years", categoryId: categoryRow.dataset.expenseCategoryRow, year: "", month: "", date: "" };
        renderCategoryDrilldown();
      } else if (categoryYear) {
        categoryView = { ...categoryView, level: "months", year: categoryYear, month: "", date: "" };
        renderCategoryDrilldown();
      } else if (categoryMonth) {
        categoryView = { ...categoryView, level: "days", month: categoryMonth, date: "" };
        renderCategoryDrilldown();
      } else if (categoryDate) {
        categoryView = { ...categoryView, level: "items", date: categoryDate };
        renderCategoryDrilldown();
      }
      return;
    }

    if (categoryError) categoryError.hidden = true;
    try {
      const body = new FormData();
      if (statusButton) {
        const nextStatus = statusButton.dataset.status;
        const category = categories.find((item) => String(item.id) === String(statusButton.dataset.expenseCategoryStatus));
        const ok = await showConfirmModal({
          title: nextStatus === "inactive" ? "Deactivate category" : "Activate category",
          message: `${nextStatus === "inactive" ? "Deactivate" : "Activate"} "${category?.name || "this category"}"?`,
          confirmLabel: nextStatus === "inactive" ? "Deactivate" : "Activate",
        });
        if (!ok) return;
        body.set("action", "set_expense_category_status");
        body.set("category_id", statusButton.dataset.expenseCategoryStatus);
        body.set("status", nextStatus);
      } else {
        const category = categories.find((item) => String(item.id) === String(deleteButton.dataset.expenseCategoryDelete));
        const ok = await showConfirmModal({
          title: "Delete category",
          message: `Delete "${category?.name || "this category"}"? This can only be done when it has no expenses.`,
          confirmLabel: "Delete",
          danger: true,
        });
        if (!ok) return;
        body.set("action", "delete_expense_category");
        body.set("category_id", deleteButton.dataset.expenseCategoryDelete);
      }
      const res = await fetch(`${getBasePath()}api/accounts.php`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not update category.");
      categoryView = { level: "categories", categoryId: "", year: "", month: "", date: "" };
      renderCategories(data.categories || []);
    } catch (err) {
      if (categoryError) { categoryError.textContent = err.message || "Could not update category."; categoryError.hidden = false; }
    }
  });

  payrollPrepare?.addEventListener("click", async () => {
    if (payrollError) payrollError.hidden = true;
    if (payrollPrepare) payrollPrepare.disabled = true;
    try {
      const body = new FormData();
      body.set("action", "prepare_payroll");
      body.set("month", currentPayrollMonth());
      const res = await fetch(`${getBasePath()}api/accounts.php`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not prepare payroll.");
      renderPayroll(data);
      await loadCategories();
    } catch (err) {
      if (payrollError) { payrollError.textContent = err.message || "Could not prepare payroll."; payrollError.hidden = false; }
    } finally {
      if (payrollPrepare) payrollPrepare.disabled = false;
    }
  });

  payrollList?.addEventListener("click", async (event) => {
    const toggle = event.target.closest("[data-payroll-toggle]");
    if (toggle) {
      const row = toggle.closest("[data-payroll-item]");
      const editor = row?.querySelector("[data-payroll-editor]");
      if (editor) {
        const open = editor.hidden;
        editor.hidden = !open;
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        if (open) {
          row?.querySelector("[data-payroll-amount]")?.focus();
        }
      }
      return;
    }

    const button = event.target.closest("[data-payroll-save]");
    if (!button) return;
    if (payrollError) payrollError.hidden = true;
    const row = button.closest("[data-payroll-item]");
    const amountInput = row?.querySelector("[data-payroll-amount]");
    button.disabled = true;
    try {
      const body = new FormData();
      body.set("action", "update_payroll_item");
      body.set("item_id", button.dataset.payrollSave);
      body.set("salary_amount", String(num(amountInput?.value)));
      const res = await fetch(`${getBasePath()}api/accounts.php`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not save salary.");
      renderPayroll(data);
    } catch (err) {
      if (payrollError) { payrollError.textContent = err.message || "Could not save salary."; payrollError.hidden = false; }
      button.disabled = false;
    }
  });

  payrollPay?.addEventListener("click", async () => {
    if (!payrollRun) return;
    if (payrollError) payrollError.hidden = true;
    if (!payrollAccount?.value) {
      if (payrollError) { payrollError.textContent = "Choose an account to pay from."; payrollError.hidden = false; }
      return;
    }
    const confirmed = await showConfirmModal({
      title: "Pay payroll",
      message: `Pay salaries for ${currentPayrollMonth()} from the selected account?`,
      confirmLabel: "Pay",
    });
    if (!confirmed) return;
    payrollPay.disabled = true;
    try {
      const body = new FormData();
      body.set("action", "pay_payroll");
      body.set("run_id", String(payrollRun.id));
      body.set("account_id", payrollAccount.value);
      const res = await fetch(`${getBasePath()}api/accounts.php`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Could not pay payroll.");
      renderPayroll(data);
      await loadExpenses();
    } catch (err) {
      if (payrollError) { payrollError.textContent = err.message || "Could not pay payroll."; payrollError.hidden = false; }
    } finally {
      payrollPay.disabled = false;
    }
  });

  if (payrollMonth && !payrollMonth.value) {
    payrollMonth.value = new Date().toISOString().slice(0, 7);
  }
  payrollMonth?.addEventListener("change", () => {
    if (payrollError) payrollError.hidden = true;
    loadPayroll().catch(() => renderPayroll({ run: null, items: [], summary: {} }));
  });

  // Payroll Workspace Open/Back/Export Handlers
  openPayrollWorkspace?.addEventListener("click", () => {
    if (payrollWorkspace) payrollWorkspace.hidden = false;
    loadPayroll().catch(() => {});
  });

  payrollWorkspaceBack?.addEventListener("click", () => {
    if (payrollWorkspace) payrollWorkspace.hidden = true;
  });

  payrollExportExcelBtn?.addEventListener("click", () => {
    const url = `${getBasePath()}api/accounts.php?action=export_payroll_excel&month=${encodeURIComponent(currentPayrollMonth())}`;
    window.location.href = url;
  });

  payrollExportPdfBtn?.addEventListener("click", () => {
    const url = `${getBasePath()}api/accounts.php?action=export_payroll_pdf&month=${encodeURIComponent(currentPayrollMonth())}`;
    window.open(url, "_blank");
  });

  payrollExportEmailToggleBtn?.addEventListener("click", () => {
    if (!payrollEmailPanel) return;
    const isHidden = payrollEmailPanel.hidden;
    payrollEmailPanel.hidden = !isHidden;
    payrollExportEmailToggleBtn.classList.toggle("active", !payrollEmailPanel.hidden);
    if (!payrollEmailPanel.hidden && payrollEmailInput) {
      payrollEmailInput.focus();
    }
  });

  payrollEmailSendBtn?.addEventListener("click", async () => {
    const recipient = payrollEmailInput?.value?.trim();
    if (!recipient || !recipient.includes("@")) {
      if (payrollEmailStatus) {
        payrollEmailStatus.textContent = "Please enter a valid recipient email address.";
        payrollEmailStatus.style.color = "#dc2626";
        payrollEmailStatus.hidden = false;
      }
      return;
    }
    if (payrollEmailStatus) {
      payrollEmailStatus.textContent = "Sending Payroll PDF via email...";
      payrollEmailStatus.style.color = "var(--color-blue)";
      payrollEmailStatus.hidden = false;
    }
    payrollEmailSendBtn.disabled = true;
    try {
      const b = new FormData();
      b.set("action", "email_payroll_pdf");
      b.set("month", currentPayrollMonth());
      b.set("recipient_email", recipient);
      const res = await fetch(`${getBasePath()}api/accounts.php`, { method: "POST", body: b });
      const d = await res.json();
      if (!res.ok || !d.ok) throw new Error(d.message || "Failed to send email.");
      if (payrollEmailStatus) {
        payrollEmailStatus.textContent = d.message || "Payroll report sent successfully!";
        payrollEmailStatus.style.color = "#16a34a";
      }
    } catch (err) {
      if (payrollEmailStatus) {
        payrollEmailStatus.textContent = err.message || "Failed to send email.";
        payrollEmailStatus.style.color = "#dc2626";
      }
    } finally {
      payrollEmailSendBtn.disabled = false;
    }
  });

  // Categories Workspace Open/Back/Export Handlers
  openCategoriesWorkspace?.addEventListener("click", () => {
    if (categoriesWorkspace) categoriesWorkspace.hidden = false;
    loadCategories().catch(() => {});
  });

  categoriesWorkspaceBack?.addEventListener("click", () => {
    if (categoryView.level === "items") {
      categoryView = { ...categoryView, level: "days", date: "" };
      renderCategoryDrilldown();
    } else if (categoryView.level === "days") {
      categoryView = { ...categoryView, level: "months", month: "", date: "" };
      renderCategoryDrilldown();
    } else if (categoryView.level === "months") {
      categoryView = { ...categoryView, level: "years", year: "", month: "", date: "" };
      renderCategoryDrilldown();
    } else if (categoryView.level === "years") {
      categoryView = { level: "categories", categoryId: "", year: "", month: "", date: "" };
      renderCategoryDrilldown();
    } else if (categoriesWorkspace) {
      categoriesWorkspace.hidden = true;
    }
  });

  categoriesExportExcelBtn?.addEventListener("click", () => {
    const url = `${getBasePath()}api/accounts.php?action=export_categories_excel`;
    window.location.href = url;
  });

  categoriesExportPdfBtn?.addEventListener("click", () => {
    const url = `${getBasePath()}api/accounts.php?action=export_categories_pdf`;
    window.open(url, "_blank");
  });

  categoriesExportEmailToggleBtn?.addEventListener("click", () => {
    if (!categoriesEmailPanel) return;
    const isHidden = categoriesEmailPanel.hidden;
    categoriesEmailPanel.hidden = !isHidden;
    categoriesExportEmailToggleBtn.classList.toggle("active", !categoriesEmailPanel.hidden);
    if (!categoriesEmailPanel.hidden && categoriesEmailInput) {
      categoriesEmailInput.focus();
    }
  });

  categoriesEmailSendBtn?.addEventListener("click", async () => {
    const recipient = categoriesEmailInput?.value?.trim();
    if (!recipient || !recipient.includes("@")) {
      if (categoriesEmailStatus) {
        categoriesEmailStatus.textContent = "Please enter a valid recipient email address.";
        categoriesEmailStatus.style.color = "#dc2626";
        categoriesEmailStatus.hidden = false;
      }
      return;
    }
    if (categoriesEmailStatus) {
      categoriesEmailStatus.textContent = "Sending Categories PDF via email...";
      categoriesEmailStatus.style.color = "var(--color-blue)";
      categoriesEmailStatus.hidden = false;
    }
    categoriesEmailSendBtn.disabled = true;
    try {
      const b = new FormData();
      b.set("action", "email_categories_pdf");
      b.set("recipient_email", recipient);
      const res = await fetch(`${getBasePath()}api/accounts.php`, { method: "POST", body: b });
      const d = await res.json();
      if (!res.ok || !d.ok) throw new Error(d.message || "Failed to send email.");
      if (categoriesEmailStatus) {
        categoriesEmailStatus.textContent = d.message || "Categories report sent successfully!";
        categoriesEmailStatus.style.color = "#16a34a";
      }
    } catch (err) {
      if (categoriesEmailStatus) {
        categoriesEmailStatus.textContent = err.message || "Failed to send email.";
        categoriesEmailStatus.style.color = "#dc2626";
      }
    } finally {
      categoriesEmailSendBtn.disabled = false;
    }
  });

  loadExpenses().then(() => {
    const params = new URLSearchParams(window.location.search);
    const targetWorkspace = params.get("workspace") || params.get("view");
    if (targetWorkspace === "expenses") {
      expenseView = { level: "years", year: "", month: "", date: "" };
      renderExpenseDrilldown();
      if (workspace) workspace.hidden = false;
    }
  });
};

const setupRealEstatePage = () => {
  const page = document.querySelector("[data-realestate-page]");
  if (!page) return;

  const RE = `${getBasePath()}api/realestate.php`;
  const currency = getStoredBusinessState().selectedBusiness?.currency || "TZS";
  const fmt = (a) => `${(Number(a) || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })} ${currency}`;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (v) => parseFloat(String(v ?? "").replace(/[^0-9.\-]/g, "")) || 0;
  // The user's own date: toISOString() gives the London one, which is still yesterday until 3am here.
  const todayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const formatDate = (dateInput) => {
    if (!dateInput) return "";
    try {
      let d;
      if (dateInput instanceof Date) {
        d = dateInput;
      } else {
        const s = String(dateInput).trim();
        if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
          const parts = s.slice(0, 10).split("-");
          d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        } else {
          d = new Date(s);
        }
      }
      return isNaN(d.getTime()) ? String(dateInput) : ZipooDates.day(d);
    } catch {
      return String(dateInput);
    }
  };
  const chargeLabel = (t) => (t === "daily" ? "/day" : (t === "yearly" ? "/yr" : "/Mo"));

  const closeWorkspace = (el) => { if (el) el.hidden = true; };
  const api = async (opts) => {
    const res = await fetch(RE + (opts.query || ""), opts.body ? { method: "POST", body: opts.body } : {});
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.message || "Request failed.");
    return data;
  };

  // ---- Summary / KPIs ----
  const kpiProperties = document.querySelector("[data-kpi-properties]");
  const kpiUnits = document.querySelector("[data-kpi-units]");
  const kpiTenancies = document.querySelector("[data-kpi-tenancies]");
  const kpiRent = document.querySelector("[data-kpi-rent]");
  const badgePropertiesCount = document.querySelector("[data-badge-properties-count]");
  const upcomingSummaryText = document.querySelector("[data-upcoming-summary-text]");
  const upcomingBadge = document.querySelector("[data-upcoming-badge]");

  const updateSummaryUI = (s) => {
    if (!s) return;
    if (kpiProperties) kpiProperties.textContent = s.properties || 0;
    if (kpiUnits) kpiUnits.textContent = `${s.units_occupied || 0} / ${s.units_total || 0}`;
    if (kpiTenancies) kpiTenancies.textContent = s.active_tenancies || 0;
    if (kpiRent) kpiRent.textContent = fmt(s.rent_collected_month || 0);
  };

  // ---- Cache & Collections ----
  let propertyCache = [];
  let unitCache = []; // units of the open property
  let allUnits = [];
  let archivedUnits = [];
  let archivedProperties = [];
  let tenancyCache = [];
  let rentOverviewCache = [];
  let paymentsCache = [];
  let staffCache = [];
  let currentProperty = null;
  let currentSmsBalance = 0;
  let currentLandlordContact = { name: "", phone: "", email: "", business_name: "" };

  // ======================= UPCOMING PAYMENTS =======================
  const upcomingPaymentsWorkspace = document.querySelector("[data-upcoming-payments-workspace]");
  const upcomingListEl = document.querySelector("[data-upcoming-list]");
  const upcomingEmptyEl = document.querySelector("[data-upcoming-empty]");

  const diffMonthsDays = (a, b) => {
    let months = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
    let anchor = addMonths(a, months);
    if (anchor > b) { months--; anchor = addMonths(a, months); }
    const days = Math.round((b - anchor) / 86400000);
    return { months, days };
  };
  const spanText = (months, days) => {
    const parts = [];
    if (months) parts.push(`${months} month${months !== 1 ? "s" : ""}`);
    if (days) parts.push(`${days} day${days !== 1 ? "s" : ""}`);
    return parts.join(" ");
  };

  const rentPeriodDate = (start, count, ct) => (ct === "daily" ? addDays(start, count) : addMonths(start, ct === "yearly" ? count * 12 : count));

  const rentPeriodWord = (ct) => ({ daily: "day", yearly: "year" }[ct] || "month");

  // Rent changes, worked out the same way as in api/realestate_lib.php. A period costs the rent in force when it starts.
  const rentRates = (t) => (t.rates?.length ? t.rates : [{ from: t.start_date, rate: Number(t.rate) || 0 }]);
  const rentRateOn = (t, date) => rentRates(t).reduce((rate, x, i) => (i === 0 || x.from <= date ? Number(x.rate) : rate), 0);
  const rentNow = (t) => { const today = isoDate(new Date()); return rentRateOn(t, t.status === "ended" && t.end_date && t.end_date < today ? t.end_date : today); };
  const nextRentChange = (t) => rentRates(t).slice(1).find((x) => x.from > isoDate(new Date()));
  const rentPeriodsDue = (start, until, ct) => {
    if (until < start) return 0;
    if (ct === "daily") return Math.round((until - start) / 86400000) + 1;
    const months = (until.getFullYear() - start.getFullYear()) * 12 + until.getMonth() - start.getMonth();
    const count = ct === "yearly" ? Math.floor(months / 12) : months;
    return rentPeriodDate(start, count, ct) <= until ? count + 1 : count;
  };
  // The rents as [number of periods before it, cents].
  const rentSteps = (t) => {
    const start = parseDate(t.start_date);
    return rentRates(t).map((x, i) => [i && start ? rentPeriodsDue(start, addDays(parseDate(x.from), -1), t.charge_type) : 0, Math.round((Number(x.rate) || 0) * 100)]);
  };
  // Cents charged for the first `count` periods.
  const rentCost = (steps, count) => steps.reduce((total, [index, cents], i) => total + Math.max(0, Math.min(count, steps[i + 1]?.[0] ?? count) - index) * cents, 0);
  // How many periods the money settles in full, and the cents left over.
  const rentCovered = (steps, paid, periodsDue) => {
    for (let i = 0; i < steps.length; i++) {
      const [index, cents] = steps[i];
      const length = steps[i + 1] ? steps[i + 1][0] - index : Infinity;
      const count = cents > 0 ? Math.floor(paid / cents) : (length === Infinity ? Math.max(0, periodsDue - index) : length);
      if (length === Infinity || count < length) return [index + count, paid - count * cents];
      paid -= length * cents;
    }
    return [0, paid];
  };

  // The same calculation as compute_tenancy_rent_math in api/realestate_lib.php: money settles the oldest unpaid period first.
  const computeRentMath = (t) => {
    const chargeType = t.charge_type;
    const start = parseDate(t.start_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. Duration from start date to today
    let stayDurationText = "—";
    if (start) {
      if (start > today) {
        const daysUntil = Math.round((start - today) / 86400000);
        stayDurationText = `Starts in ${daysUntil} day${daysUntil !== 1 ? "s" : ""}`;
      } else {
        const { months, days } = diffMonthsDays(start, today);
        stayDurationText = spanText(months, days) || "Started today";
      }
    }

    // 2. Periods started so far. An ended tenancy is not charged from its end date on.
    const cents = (v) => Math.round((Number(v) || 0) * 100);
    const steps = rentSteps(t);
    const paidCents = Math.max(0, cents(t.total_paid));
    let periodsDue = 0;
    if (start) {
      const until = t.status === "ended" ? new Date(Math.min(today, addDays(parseDate(t.end_date) || today, -1))) : today;
      periodsDue = rentPeriodsDue(start, until, chargeType);
    }

    // 3. Periods paid for, the first unpaid date and the money still owed
    const [periodsCovered] = rentCovered(steps, paidCents, periodsDue);
    const balance = Math.max(0, rentCost(steps, periodsDue) - paidCents) / 100;
    const nextRate = (rentCost(steps, periodsCovered + 1) - rentCost(steps, periodsCovered)) / 100;
    const expectedDate = start ? rentPeriodDate(start, periodsCovered, chargeType) : null;
    const paidUntilDate = expectedDate && periodsCovered > 0 ? addDays(expectedDate, -1) : null;

    let daysDiff = -999999;
    let statusText = "Due immediately";
    let statusCls = "out-of-stock";
    let deadlineText = "Due immediately";
    let nextPaymentText = "Due immediately";

    if (expectedDate) {
      daysDiff = Math.round((expectedDate - today) / 86400000);
      const formattedExp = formatDate(expectedDate);

      if (daysDiff > 0) {
        if (chargeType === "daily") {
          statusText = `Due in ${daysDiff} day${daysDiff !== 1 ? "s" : ""}`;
        } else {
          const { months, days } = diffMonthsDays(today, expectedDate);
          const txt = spanText(months, days);
          statusText = txt ? `Due in ${txt}` : `Due in ${daysDiff}d`;
        }
        statusCls = daysDiff <= 7 ? "low-stock" : "in-stock";
        deadlineText = `Expected: ${formattedExp} (${daysDiff}d left)`;
        nextPaymentText = `Next Payment: ${formattedExp}`;
      } else if (daysDiff === 0) {
        statusText = "Due Today";
        statusCls = "low-stock";
        deadlineText = `Expected: Today (${formattedExp})`;
        nextPaymentText = `Next Payment: Today (${formattedExp})`;
      } else {
        const overdueDays = Math.abs(daysDiff);
        if (chargeType === "daily") {
          statusText = `Overdue ${overdueDays} day${overdueDays !== 1 ? "s" : ""}`;
        } else {
          const { months, days } = diffMonthsDays(expectedDate, today);
          const txt = spanText(months, days);
          statusText = `Overdue by ${txt || overdueDays + "d"}`;
        }
        statusCls = "out-of-stock";
        deadlineText = `Overdue since ${formattedExp} (${overdueDays}d ago)`;
        nextPaymentText = `Was due: ${formattedExp}`;
      }
    }

    let coveredText = "";
    if (periodsCovered === 0) {
      coveredText = paidCents > 0 ? "part paid" : "0 periods paid";
    } else if (chargeType === "daily") {
      coveredText = `${periodsCovered} day${periodsCovered !== 1 ? "s" : ""} paid`;
    } else if (chargeType === "yearly") {
      coveredText = `${periodsCovered} year${periodsCovered !== 1 ? "s" : ""} paid`;
    } else {
      coveredText = `${periodsCovered} month${periodsCovered !== 1 ? "s" : ""} paid`;
    }

    return {
      stayDurationText,
      periodsDue,
      nextRate,
      periodsCovered,
      coveredText,
      expectedDate,
      expectedDateFormatted: expectedDate ? formatDate(expectedDate) : "—",
      paidUntilFormatted: paidUntilDate ? formatDate(paidUntilDate) : (paidCents > 0 ? "Part paid" : "No rent recorded"),
      balance,
      daysDiff,
      statusText,
      statusCls,
      deadlineText,
      nextPaymentText,
    };
  };

  const remainingInfo = (paidUntil, chargeType) => {
    if (!paidUntil) {
      return {
        text: "Renewal: Not paid",
        deadlineText: "No renewal date",
        nextPaymentText: "Next Payment: Due immediately",
        nextPaymentDate: null,
        cls: "out-of-stock",
        daysDiff: -999999,
      };
    }
    const end = parseDate(paidUntil);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (!end) return { text: "—", deadlineText: "—", nextPaymentText: "—", nextPaymentDate: null, cls: "", daysDiff: 999999 };

    const nextPay = new Date(end);
    nextPay.setDate(nextPay.getDate() + 1);
    const formattedNext = formatDate(nextPay);
    const formattedEnd = formatDate(paidUntil);
    const dayDiff = Math.round((end - today) / 86400000);

    if (end >= today) {
      if (chargeType === "daily") {
        return {
          text: dayDiff <= 0 ? "Renewal: Due today" : `Renewal: in ${dayDiff} day${dayDiff !== 1 ? "s" : ""}`,
          deadlineText: `Renewal: ${formattedEnd} (${dayDiff}d left)`,
          nextPaymentText: `Next Payment: ${formattedNext}`,
          nextPaymentDate: nextPay,
          cls: dayDiff <= 3 ? "low-stock" : "in-stock",
          daysDiff: dayDiff,
        };
      }
      const { months, days } = diffMonthsDays(today, end);
      const txt = spanText(months, days);
      return {
        text: txt ? `Renewal: in ${txt}` : "Renewal: Due today",
        deadlineText: `Renewal: ${formattedEnd} (${txt || "today"})`,
        nextPaymentText: `Next Payment: ${formattedNext}`,
        nextPaymentDate: nextPay,
        cls: (months === 0 && days <= 3) ? "low-stock" : "in-stock",
        daysDiff: dayDiff,
      };
    }
    if (chargeType === "daily") {
      const overdueDays = Math.abs(dayDiff);
      return {
        text: `Overdue ${overdueDays} day${overdueDays !== 1 ? "s" : ""}`,
        deadlineText: `Expired ${formattedEnd} (${overdueDays}d overdue)`,
        nextPaymentText: `Next Payment: Was due ${formattedNext}`,
        nextPaymentDate: nextPay,
        cls: "out-of-stock",
        daysDiff: dayDiff,
      };
    }
    const { months, days } = diffMonthsDays(end, today);
    return {
      text: `Overdue by ${spanText(months, days) || "0 days"}`,
      deadlineText: `Expired ${formattedEnd} (${spanText(months, days) || "0d"} overdue)`,
      nextPaymentText: `Next Payment: Was due ${formattedNext}`,
      nextPaymentDate: nextPay,
      cls: "out-of-stock",
      daysDiff: dayDiff,
    };
  };

  const renderUpcomingPayments = (list) => {
    rentOverviewCache = list || [];
    // Filter active tenancies and sort by closest deadline (ascending daysDiff)
    const active = rentOverviewCache
      .filter((r) => r.status === "active")
      .map((r) => ({
        ...r,
        _math: computeRentMath(r),
      }))
      .sort((a, b) => a._math.daysDiff - b._math.daysDiff);

    // Update banner summary
    const overdueCount = active.filter((r) => r._math.daysDiff < 0).length;
    const dueSoonCount = active.filter((r) => r._math.daysDiff >= 0 && r._math.daysDiff <= 7).length;
    if (upcomingSummaryText) {
      if (overdueCount > 0) {
        upcomingSummaryText.textContent = `${overdueCount} overdue • ${fmt(active.reduce((sum, r) => sum + r._math.balance, 0))} owed`;
      } else if (dueSoonCount > 0) {
        upcomingSummaryText.textContent = `${dueSoonCount} due soon • ${active.length} active tenancies`;
      } else if (active.length > 0) {
        upcomingSummaryText.textContent = `${active.length} active tenancies tracked`;
      } else {
        upcomingSummaryText.textContent = "Check tenancy renewal & rent deadlines";
      }
    }
    if (upcomingBadge) {
      upcomingBadge.textContent = overdueCount > 0 ? `${overdueCount} overdue` : `${active.length} active`;
    }

    if (!active.length) {
      if (upcomingListEl) upcomingListEl.replaceChildren();
      if (upcomingEmptyEl) upcomingEmptyEl.hidden = false;
      return;
    }
    if (upcomingEmptyEl) upcomingEmptyEl.hidden = true;
    if (upcomingListEl) {
      upcomingListEl.innerHTML = active.map((r) => {
        const math = r._math;
        const contractDeadline = r.end_date ? ` • Lease ends ${formatDate(r.end_date)}` : "";
        return `
          <div class="re-card-item" style="display:flex;flex-direction:column;gap:10px;padding:14px;background:#fff;border:1px solid var(--color-line);border-radius:12px;margin-bottom:10px;cursor:pointer;" data-rent-open="${r.tenancy_id}">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;">
              <div style="min-width:0;">
                <div style="font-weight:800;color:var(--color-navy);font-size:0.95rem;">
                  ${esc(r.tenant_name)}
                  <span style="font-size:0.78rem;font-weight:600;color:var(--color-muted);">(${esc(r.property_name)} • ${esc(r.unit_name)})</span>
                </div>
                <div style="font-size:0.8rem;color:var(--color-blue);font-weight:700;margin:3px 0;">
                  ${fmt(rentNow(r))}<span style="color:var(--color-muted);font-weight:500;">${chargeLabel(r.charge_type)}</span>
                  &bull; <span style="color:var(--color-navy);">${esc(math.deadlineText)}</span>${contractDeadline}
                </div>
              </div>
              <span class="badge-stock ${math.statusCls}" style="white-space:nowrap;font-size:0.75rem;">${esc(math.statusText)}</span>
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));gap:6px;background:#f8fafc;padding:8px 10px;border-radius:8px;font-size:0.75rem;border:1px solid #f1f5f9;">
              <div><span style="color:var(--color-muted);">Stay Duration:</span> <strong style="color:var(--color-navy);">${esc(math.stayDurationText)}</strong></div>
              <div><span style="color:var(--color-muted);">Collected:</span> <strong style="color:var(--color-navy);">${fmt(r.total_paid)} (${esc(math.coveredText)})</strong></div>
              <div><span style="color:var(--color-muted);">Owed:</span> <strong style="color:${math.balance > 0 ? "var(--color-danger,#ef4444)" : "var(--color-navy)"};">${fmt(math.balance)}</strong></div>
              <div><span style="color:var(--color-muted);">Deadline / Next Due:</span> <strong style="color:var(--color-blue);">${esc(math.expectedDateFormatted)}</strong></div>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:6px;border-top:1px dashed var(--color-line);">
              <div style="font-size:0.74rem;color:var(--color-muted);">
                Started ${formatDate(r.start_date)}
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex:0 0 auto;">
                <button type="button" class="btn btn-outline btn-sm" data-remind-rent="${r.tenancy_id}" style="padding:4px 10px;font-size:0.75rem;display:flex;align-items:center;gap:4px;">
                  <svg viewBox="0 0 512 512" aria-hidden="true" style="width:13px;height:13px;fill:currentColor;"><path d="M448 384l-32-32V240c0-80-60-146-136-158V64c0-17.7-14.3-32-32-32s-32 14.3-32 32v18C140 94 80 160 80 240v112l-32 32v32h400v-32zm-192 96c22.1 0 40-17.9 40-40h-80c0 22.1 17.9 40 40 40z"/></svg>
                  Remind
                </button>
                <button type="button" class="btn btn-primary btn-sm" data-quick-pay="${r.tenancy_id}" style="padding:4px 10px;font-size:0.75rem;">+ Collect</button>
              </div>
            </div>
          </div>`;
      }).join("");
    }
  };

  // ======================= PROPERTIES & UNITS =======================
  const propertiesList = document.querySelector("[data-properties-list]");
  const propertiesEmpty = document.querySelector("[data-properties-empty]");
  const propertyDetailWorkspace = document.querySelector("[data-property-detail-workspace]");
  const propertyDetailName = document.querySelector("[data-property-detail-name]");
  const propertyDetailMeta = document.querySelector("[data-property-detail-meta]");
  const unitsList = document.querySelector("[data-units-list]");
  const unitsEmpty = document.querySelector("[data-units-empty]");

  const renderProperties = (list) => {
    propertyCache = list || [];
    if (badgePropertiesCount) badgePropertiesCount.textContent = `${propertyCache.length} propert${propertyCache.length === 1 ? "y" : "ies"}`;
    if (!propertyCache.length) {
      if (propertiesList) propertiesList.replaceChildren();
      if (propertiesEmpty) propertiesEmpty.hidden = false;
      return;
    }
    if (propertiesEmpty) propertiesEmpty.hidden = true;
    if (propertiesList) {
      propertiesList.innerHTML = propertyCache.map((p) => `
        <button type="button" class="re-prop" data-prop-open="${p.id}">
          <span class="re-prop-icon">${svgMarkup("building", { size: 20 })}</span>
          <span class="re-prop-text">
            <strong>${esc(p.name)} <em>Property</em></strong>
            <small>${esc([p.location, unitsText(p)].filter(Boolean).join(" • "))}</small>
          </span>
          ${lineArrow}
        </button>`).join("");
    }
  };

  const lineArrow = '<svg class="re-arrow" viewBox="0 0 512 512" aria-hidden="true"><path d="M200 112l144 144-144 144" /></svg>';
  const unitsText = (p) => {
    const total = Number(p.units_count) || 0;
    if (!total) return "No units yet";
    return `${total} unit${total === 1 ? "" : "s"}, ${Number(p.occupied_count) || 0} occupied`;
  };
  const sameId = (a, b) => String(a) === String(b);
  const unitTenancies = (unitId) => tenancyCache.filter((t) => sameId(t.unit_id, unitId));
  const currentTenancyOf = (unitId) => unitTenancies(unitId).find((t) => t.status === "active");

  // The agreed lease end of someone still renting. Null when there is no fixed end.
  const leaseInfo = (t) => {
    const end = t?.status === "active" ? parseDate(t.end_date) : null;
    if (!end) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Math.round((end - today) / 86400000);
    const count = `${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"}`;
    return { days, soon: days <= 30, text: days < 0 ? `Ended ${count} ago` : (days === 0 ? "Ends today" : `Ends in ${count}`) };
  };

  // Home: leases to renew, soonest first. The dashboard alert uses the same 30 days.
  const renderLeasesEnding = () => {
    const box = document.querySelector("[data-leases-ending]");
    if (!box) return;
    const list = tenancyCache.map((t) => ({ t, lease: leaseInfo(t) })).filter((x) => x.lease?.soon).sort((a, b) => a.lease.days - b.lease.days);
    box.hidden = !list.length;
    box.querySelector("[data-leases-ending-list]").innerHTML = list.map(({ t, lease }) => `
      <button type="button" class="re-row" data-lease-open="${t.unit_id}" data-property="${t.property_id}">
        <span><strong>${esc(t.tenant_name)}</strong><small>${esc(t.property_name)} • ${esc(t.unit_name)}</small></span>
        <span class="re-row-end"><b class="${lease.days < 0 ? "re-owed" : ""}">${lease.text}</b><small>${formatDate(t.end_date)}</small></span>
        ${lineArrow}
      </button>`).join("");
  };

  // One unit on one line: its name and who is in it. Opens the unit screen.
  const unitLine = (u) => {
    const tenancy = currentTenancyOf(u.id);
    const owed = tenancy ? computeRentMath(tenancy).balance : 0;
    const note = u.status === "inactive" ? "Archived" : (tenancy ? tenancy.tenant_name : "Vacant");
    return `
      <button type="button" class="re-line" data-unit-open="${u.id}">
        <strong>${esc(u.name)}</strong>
        <span class="re-line-note">${esc(note)}</span>
        ${owed > 0 ? `<span class="re-owed">Owes ${fmt(owed)}</span>` : ""}
        ${lineArrow}
      </button>`;
  };

  const renderUnits = (list) => {
    unitCache = list || [];
    if (unitsEmpty) unitsEmpty.hidden = unitCache.length > 0;
    if (unitsList) {
      unitsList.hidden = !unitCache.length;
      unitsList.innerHTML = unitCache.map(unitLine).join("");
    }
    const archived = archivedUnits.filter((u) => sameId(u.property_id, currentProperty?.id));
    const box = document.querySelector("[data-archived-units]");
    if (!box) return;
    box.hidden = !archived.length;
    box.querySelector("[data-archived-units-count]").textContent = String(archived.length);
    box.querySelector("[data-archived-units-list]").innerHTML = archived.map(unitLine).join("");
  };

  const renderArchivedProperties = () => {
    const box = document.querySelector("[data-archived-properties]");
    if (!box) return;
    box.hidden = !archivedProperties.length;
    box.querySelector("[data-archived-properties-count]").textContent = String(archivedProperties.length);
    box.querySelector("[data-archived-properties-list]").innerHTML = archivedProperties.map((p) => `
      <div class="re-line">
        <strong>${esc(p.name)}</strong>
        <span class="re-line-note">${esc(p.location || "")}</span>
        <button type="button" class="btn btn-outline btn-sm" data-prop-restore="${p.id}">Restore</button>
      </div>`).join("");
  };

  // ======================= UNIT SCREEN =======================
  const unitWorkspace = document.querySelector("[data-unit-workspace]");
  const unitTenantEl = document.querySelector("[data-unit-tenant]");
  const unitPanel = document.querySelector("[data-unit-panel]");
  let currentUnitId = null;
  let unitTab = "details";
  let unitPayments = null; // every payment of the open unit, once loaded

  const currentUnit = () => [...allUnits, ...archivedUnits].find((u) => sameId(u.id, currentUnitId));

  // A deposit is money held for the tenant, not rent.
  const depositInfo = (t) => {
    const entries = t?.deposits || [];
    const cents = (list) => list.reduce((total, d) => total + Math.round((Number(d.amount) || 0) * 100), 0);
    const held = (cents(entries.filter((d) => d.kind === "received")) - cents(entries.filter((d) => d.kind !== "received"))) / 100;
    const agreed = Number(t?.deposit) || 0;
    const due = t?.status === "active" ? Math.max(0, Math.round((agreed - held) * 100) / 100) : 0;
    return {
      entries, held, agreed, due,
      text: held > 0 ? `Holding ${fmt(held)}` : (due > 0 ? `${fmt(due)} not received` : (entries.length ? "Settled" : "None")),
      note: held > 0 && due > 0 ? `${fmt(due)} still to receive` : "",
      button: held > 0 ? "Manage" : (due > 0 ? "Receive" : (entries.length ? "View" : "Add")),
    };
  };

  const unitTenantHtml = (u, tenancy) => {
    if (u.status === "inactive") {
      return `<p>This unit is archived. Its tenants and payments are kept below.</p>
        <button type="button" class="btn btn-primary full" data-unit-restore="${u.id}">Restore unit</button>`;
    }
    if (!tenancy) {
      return `<p>This unit is vacant.</p>
        <button type="button" class="btn btn-primary full" data-unit-new-tenancy="${u.id}">Assign tenant</button>`;
    }
    const math = computeRentMath(tenancy);
    const phone = String(tenancy.tenant_phone || "").trim();
    const lease = leaseInfo(tenancy);
    const change = nextRentChange(tenancy);
    const deposit = depositInfo(tenancy);
    return `
      <div class="re-tenant">
        <div>
          <small>Current tenant</small>
          <strong>${esc(tenancy.tenant_name)}</strong>
          <span>${phone ? `<a href="tel:${esc(phone.replace(/[^+\d]/g, ""))}">${esc(phone)}</a> • ` : ""}Since ${formatDate(tenancy.start_date)}</span>
        </div>
      </div>
      <dl class="re-facts">
        <div><dt>Owes now</dt><dd class="${math.balance > 0 ? "re-owed" : ""}">${fmt(math.balance)}</dd></div>
        <div><dt>Next rent due</dt><dd>${esc(math.expectedDateFormatted)}</dd></div>
      </dl>
      <div class="re-lease">
        <span><small>Rent</small><strong>${fmt(rentNow(tenancy))}${chargeLabel(tenancy.charge_type)}</strong>${change ? `<em>${fmt(change.rate)} from ${formatDate(change.from)}</em>` : ""}</span>
        <button type="button" class="btn btn-outline btn-sm" data-rate-edit="${tenancy.id}">Change</button>
      </div>
      <div class="re-lease${lease?.soon ? " soon" : ""}">
        <span><small>Lease ends</small><strong>${lease ? formatDate(tenancy.end_date) : "No fixed end"}</strong>${lease?.soon ? `<em>${lease.text}</em>` : ""}</span>
        <button type="button" class="btn btn-outline btn-sm" data-lease-edit="${tenancy.id}">${lease ? "Renew" : "Set date"}</button>
      </div>
      <div class="re-lease">
        <span><small>Deposit</small><strong>${deposit.text}</strong>${deposit.note ? `<em>${deposit.note}</em>` : ""}</span>
        <button type="button" class="btn btn-outline btn-sm" data-deposit-edit="${tenancy.id}">${deposit.button}</button>
      </div>
      <button type="button" class="btn btn-primary full" data-quick-pay="${tenancy.id}">Record rent</button>
      <div class="re-actions">
        <button type="button" class="btn btn-outline" data-remind-rent="${tenancy.id}">Send reminder</button>
        <button type="button" class="btn btn-outline" data-tenancy-end="${tenancy.id}">End tenancy</button>
      </div>`;
  };

  const unitDetailsHtml = (u, tenancy) => {
    const utils = (Array.isArray(u.utilities) ? u.utilities : []).filter((x) => x && x.name && x.value);
    const amens = (Array.isArray(u.amenities) ? u.amenities : []).filter(Boolean);
    const list = (rows) => `<dl class="re-details">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
    const rent = (rate, ct) => `${fmt(rate)} per ${rentPeriodWord(ct)}`;
    const same = tenancy && rentNow(tenancy) === Number(u.rate) && tenancy.charge_type === u.charge_type;
    const rows = [
      ...(tenancy ? [["Rent", rent(rentNow(tenancy), tenancy.charge_type)]] : []),
      ...(same ? [] : [[tenancy ? "Rent for the next tenant" : "Rent", rent(u.rate, u.charge_type)]]),
      ...(u.notes ? [["Notes", u.notes]] : []),
    ];
    // Added from the menu at the top, and shown only once there is something to show.
    const extras = (utils.length ? `<h3 class="re-title">Utilities &amp; accounts</h3>${list(utils.map((x) => [x.name, x.value]))}` : "")
      + (amens.length ? `<h3 class="re-title">Amenities</h3><ul class="re-amenities">${amens.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>` : "");
    return `${list(rows)}${extras}`;
  };

  const renderUnitScreen = () => {
    const u = currentUnit();
    if (!u) { closeWorkspace(unitWorkspace); return; }
    const tenancy = currentTenancyOf(u.id);
    const archived = u.status === "inactive";
    const tenancies = unitTenancies(u.id);
    const old = tenancies.filter((t) => t.status !== "active");
    const payments = (unitPayments || paymentsCache).filter((p) => tenancies.some((t) => sameId(t.id, p.tenancy_id)));

    document.querySelector("[data-unit-name]").textContent = `${u.name} - Unit`;
    document.querySelector("[data-unit-meta]").textContent = `${u.property_name || currentProperty?.name || "Property"} • ${fmt(tenancy ? rentNow(tenancy) : u.rate)}${chargeLabel((tenancy || u).charge_type)}`;
    const badge = document.querySelector("[data-unit-status]");
    badge.textContent = archived ? "Archived" : (tenancy ? "Occupied" : "Vacant");
    badge.className = `badge-stock ${archived ? "out-of-stock" : (tenancy ? "in-stock" : "low-stock")}`;
    document.querySelector("[data-unit-menu]").style.visibility = archived ? "hidden" : "";
    const removeItem = document.querySelector("[data-unit-menu] [data-unit-delete]");
    removeItem.dataset.unitDelete = u.id;
    setRemoveLabel(removeItem, tenancies.length > 0, "unit");
    unitTenantEl.innerHTML = unitTenantHtml(u, tenancy);

    const counts = { tenants: old.length, payments: payments.length };
    unitWorkspace.querySelectorAll("[data-unit-tab]").forEach((tab) => {
      const key = tab.dataset.unitTab;
      tab.setAttribute("aria-selected", String(key === unitTab));
      tab.textContent = { details: "Details", tenants: "Old tenants", payments: "Payments" }[key] + (counts[key] ? ` (${counts[key]})` : "");
      if (key === unitTab) unitPanel.setAttribute("aria-labelledby", tab.id);
    });
    if (unitTab === "details") {
      unitPanel.innerHTML = unitDetailsHtml(u, tenancy);
    } else if (unitTab === "tenants") {
      unitPanel.innerHTML = old.length ? `<div class="re-lines">${old.map((t) => {
        const owed = computeRentMath(t).balance;
        const { held } = depositInfo(t);
        return `<button type="button" class="re-row" data-rent-open="${t.id}">
          <span><strong>${esc(t.tenant_name)}</strong><small>${formatDate(t.start_date)} → ${t.end_date ? formatDate(t.end_date) : "Ended"}</small></span>
          <span class="re-row-end"><b>Paid ${fmt(t.total_paid)}</b>${owed > 0 ? `<small class="re-owed">Owes ${fmt(owed)}</small>` : ""}${held > 0 ? `<small>Deposit held ${fmt(held)}</small>` : ""}</span>
          ${lineArrow}
        </button>`;
      }).join("")}</div>` : '<p class="re-empty">No old tenants yet. When a tenancy ends, it is kept here.</p>';
    } else {
      unitPanel.innerHTML = payments.length ? `<div class="re-lines">${payments.map((p) => `
        <div class="re-pay"><button type="button" class="re-row" data-rent-open="${p.tenancy_id}">
          <span><strong>${esc(p.tenant_name)}</strong><small>${esc(ZipooDates.text(p.period_label))}</small></span>
          <span class="re-row-end"><b>${fmt(p.amount)}</b><small>${formatDate(p.paid_date)}${p.account_name ? ` • ${esc(p.account_name)}` : ""}</small></span>
        </button><button type="button" class="btn btn-outline btn-sm" data-rent-receipt="${p.id}">Receipt</button></div>`).join("")}</div>` : '<p class="re-empty">No rent recorded for this unit yet.</p>';
    }
  };

  // The main load brings only the latest payments of the whole business, so fetch this unit's own.
  const loadUnitPayments = async () => {
    const id = currentUnitId;
    try {
      const d = await api({ query: `?resource=payments&unit_id=${encodeURIComponent(id)}` });
      if (id !== currentUnitId) return;
      unitPayments = d.payments || [];
      renderUnitScreen();
    } catch { /* keep showing the latest payments */ }
  };

  const openUnitScreen = (id) => {
    currentUnitId = id;
    unitTab = "details";
    unitPayments = null;
    unitWorkspace.hidden = false;
    unitWorkspace.querySelector(".fullscreen-body").scrollTop = 0;
    renderUnitScreen();
    loadUnitPayments();
  };

  // After a change, redraw whichever screens are open.
  const refreshOpenScreens = () => {
    if (currentProperty && propertyDetailWorkspace && !propertyDetailWorkspace.hidden) openPropertyDetail(currentProperty.id);
    if (currentUnitId && unitWorkspace && !unitWorkspace.hidden) { renderUnitScreen(); loadUnitPayments(); }
  };

  const postAction = async (fields) => {
    const b = new FormData();
    Object.entries(fields).forEach(([key, value]) => b.set(key, String(value)));
    return api({ body: b });
  };

  // Property screen: the numbers at the top and the details beside the units.
  const PROPERTY_TYPES = { residential: "Residential", apartment: "Apartment block", house: "House", commercial: "Commercial", land: "Land / Plot", other: "Other" };
  const renderPropertyOverview = (p) => {
    const stats = document.querySelector("[data-property-stats]");
    const details = document.querySelector("[data-property-details]");
    if (!stats || !details) return;
    const today = new Date();
    const monthDays = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const perMonth = (x) => (x.charge_type === "daily" ? rentNow(x) * monthDays : (x.charge_type === "yearly" ? Math.round(rentNow(x) / 12) : rentNow(x)));
    const sum = (list, value) => list.reduce((total, x) => total + (Number(value(x)) || 0), 0);
    const tenancies = tenancyCache.filter((t) => sameId(t.property_id, p.id)).map((t) => ({ t, math: computeRentMath(t) }));
    const active = tenancies.filter(({ t }) => t.status === "active");
    const owing = tenancies.filter(({ math }) => math.balance > 0);
    const gone = owing.filter(({ t }) => t.status !== "active").length;
    const owed = sum(owing, ({ math }) => math.balance);
    const total = p.units.length;
    const occupied = p.units.filter((u) => currentTenancyOf(u.id)).length;
    const vacant = p.units.filter((u) => !currentTenancyOf(u.id));
    const percent = total ? Math.round((occupied / total) * 100) : 0;
    const rent = sum(active, ({ t }) => perMonth(t));
    const card = (label, value, note, extra = "", cls = "") => `
      <div class="stock-kpi-card ${cls}"><span class="kpi-label">${label}</span><strong class="kpi-val">${value}</strong>${extra}<small>${note}</small></div>`;
    stats.hidden = !total && !tenancies.length;
    stats.innerHTML = [
      card("Occupied", `${occupied} / ${total}`, vacant.length ? `${percent}% full, ${vacant.length} vacant` : "Fully occupied",
        `<span class="re-bar" aria-hidden="true"><i style="width:${percent}%"></i></span>`),
      card("Rent per month", fmt(rent), vacant.length ? `${fmt(rent + sum(vacant, perMonth))} when full` : "All units rented"),
      card("Collected this month", p.collected_month === undefined ? "—" : fmt(p.collected_month), today.toLocaleDateString(getSavedLanguage() === "sw" ? "sw" : "en-GB", { month: "long", year: "numeric" })),
      card("Rent owed", fmt(owed), owing.length ? `${owing.length} tenant${owing.length === 1 ? "" : "s"}${gone ? `, ${gone} moved out` : ""}` : "Nothing owed", "", owed > 0 ? "alert" : ""),
    ].join("");

    const next = active.filter(({ math }) => math.expectedDate && math.daysDiff >= 0).sort((a, b) => a.math.daysDiff - b.math.daysDiff)[0];
    const ending = active.filter(({ t }) => leaseInfo(t)?.soon).length;
    const held = sum(tenancies, ({ t }) => depositInfo(t).held);
    details.innerHTML = [
      ["Type", PROPERTY_TYPES[p.type] || p.type],
      ["Location", p.location || "Not set"],
      ["Current tenants", active.length],
      ["Next rent due", next ? `${next.math.expectedDateFormatted} • ${next.t.tenant_name}` : ""],
      ["Leases to renew", ending || ""],
      ["Deposits held", held > 0 ? fmt(held) : ""],
      ["Rent collected so far", fmt(sum(tenancies, ({ t }) => t.total_paid))],
      ["Added on", p.created_at ? formatDate(p.created_at.slice(0, 10)) : ""],
      ["Notes", p.notes],
    ].filter(([, value]) => value !== "" && value != null).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(String(v))}</dd></div>`).join("");
  };

  // Anything ever rented is archived, so its tenants and payments stay. The rest is deleted for good.
  const setRemoveLabel = (item, used, what) => {
    delete item.dataset.i18nAutoText;
    item.textContent = `${used ? "Archive" : "Remove"} ${what}`;
  };
  const openPropertyDetail = (id) => {
    const property = propertyCache.find((p) => sameId(p.id, id));
    if (!property) { closeWorkspace(propertyDetailWorkspace); return; }
    currentProperty = { ...property, units: allUnits.filter((u) => sameId(u.property_id, id)) };
    if (propertyDetailName) propertyDetailName.textContent = `${property.name} - Property`;
    if (propertyDetailMeta) {
      propertyDetailMeta.textContent = property.location || "";
      propertyDetailMeta.parentElement.hidden = !property.location;
    }
    setRemoveLabel(document.querySelector("[data-prop-menu] [data-prop-delete]"), tenancyCache.some((t) => sameId(t.property_id, id)), "property");
    renderPropertyOverview(currentProperty);
    renderUnits(currentProperty.units);
    if (propertyDetailWorkspace) propertyDetailWorkspace.hidden = false;
  };

  // ======================= TENANCIES =======================
  const tenanciesListEl = document.querySelector("[data-tenancies-list]");
  const tenanciesEmpty = document.querySelector("[data-tenancies-empty]");

  const renderTenancies = (list) => {
    tenancyCache = list || [];
    if (!tenanciesListEl) return;
    if (!tenancyCache.length) {
      tenanciesListEl.replaceChildren();
      if (tenanciesEmpty) tenanciesEmpty.hidden = false;
      return;
    }
    if (tenanciesEmpty) tenanciesEmpty.hidden = true;
    tenanciesListEl.innerHTML = tenancyCache.map((t) => {
      const isActive = t.status === "active";
      const badge = isActive ? `<span class="badge-stock in-stock">Active</span>` : `<span class="badge-stock out-of-stock">Ended</span>`;
      const endBtn = isActive ? `<button type="button" class="btn btn-danger-outline btn-sm" data-tenancy-end="${t.id}" style="padding:4px 8px;font-size:0.75rem;">End</button>` : "";
      return `
        <div class="re-card-item" data-tenancy-open="${t.id}" style="display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;">
          <div style="min-width:0;text-align:left;">
            <div style="font-weight:800;color:var(--color-navy);font-size:0.92rem;">${esc(t.tenant_name)} ${badge}</div>
            <div style="font-size:0.78rem;color:var(--color-muted);">${esc(t.property_name)} • ${esc(t.unit_name)}</div>
            <div style="font-size:0.78rem;color:var(--color-blue);font-weight:700;">${fmt(rentNow(t))}<span style="color:var(--color-muted);font-weight:500;">${chargeLabel(t.charge_type)}</span> • from ${formatDate(t.start_date)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex:0 0 auto;">
            ${endBtn}
            <svg class="svg-ico" viewBox="0 0 512 512" aria-hidden="true" style="width:16px;height:16px;color:var(--color-muted);"><path d="M184 112l144 144-144 144" /></svg>
          </div>
        </div>`;
    }).join("");
  };

  // ======================= PAYMENT HISTORY =======================
  const historyListEl = document.querySelector("[data-history-list]");
  const historyEmptyEl = document.querySelector("[data-history-empty]");

  const renderHistory = (list) => {
    paymentsCache = list || [];
    if (!historyListEl) return;
    if (!paymentsCache.length) {
      historyListEl.replaceChildren();
      if (historyEmptyEl) historyEmptyEl.hidden = false;
      return;
    }
    if (historyEmptyEl) historyEmptyEl.hidden = true;
    historyListEl.innerHTML = paymentsCache.map((p) => {
      const period = ZipooDates.text(p.period_label);
      const sub = [p.property_name ? `${p.property_name}/${p.unit_name}` : "", period, `Paid ${formatDate(p.paid_date)}`, p.account_name].filter(Boolean).map(esc).join(" • ");
      return `
        <div class="re-card-item" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="min-width:0;text-align:left;">
            <div style="font-weight:800;color:var(--color-navy);font-size:0.92rem;">${esc(p.tenant_name)} <span style="color:var(--color-blue);margin-left:6px;">${fmt(p.amount)}</span></div>
            <div style="font-size:0.76rem;color:var(--color-muted);">${sub}</div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-rent-open="${p.tenancy_id}" style="padding:4px 10px;font-size:0.75rem;">View</button>
        </div>`;
    }).join("");
  };

  // ======================= STAFF =======================
  const staffListEl = document.querySelector("[data-staff-list]");
  const staffEmpty = document.querySelector("[data-staff-empty]");

  const renderStaff = (list) => {
    staffCache = list || [];
    if (!staffListEl) return;
    if (!staffCache.length) {
      staffListEl.replaceChildren();
      if (staffEmpty) staffEmpty.hidden = false;
      return;
    }
    if (staffEmpty) staffEmpty.hidden = true;
    staffListEl.innerHTML = staffCache.map((s) => `
      <div class="re-card-item" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <div style="min-width:0;text-align:left;">
          <div style="font-weight:800;color:var(--color-navy);font-size:0.92rem;text-transform:capitalize;">${esc(s.name)}</div>
          <div style="font-size:0.78rem;color:var(--color-muted);text-transform:capitalize;">${esc(s.role)}${s.phone ? " • " + esc(s.phone) : ""}${s.property_name ? " • " + esc(s.property_name) : ""}</div>
        </div>
        <div style="display:flex;gap:6px;flex:0 0 auto;">
          <button type="button" class="btn btn-outline btn-sm" data-staff-edit="${s.id}">Edit</button>
          <button type="button" class="btn btn-danger-outline btn-sm" data-staff-delete="${s.id}">Delete</button>
        </div>
      </div>`).join("");
  };

  // ======================= TENANTS DIRECTORY =======================
  const badgeTenantsCount = document.querySelector("[data-badge-tenants-count]");
  const openTenantsBtn = document.querySelector("[data-open-tenants-workspace]");
  const tenantsHomeSubtitle = document.querySelector("[data-tenants-home-subtitle]");
  const tenantsHomeBadge = document.querySelector("[data-tenants-home-badge]");
  const tenantsWorkspace = document.querySelector("[data-tenants-workspace]");
  const tenantsWorkspaceClose = document.querySelector("[data-tenants-workspace-close]");
  const tenantsSearchInput = document.querySelector("[data-tenants-search]");
  const tabTenantsActiveBtn = document.querySelector('[data-tab-tenants="active"]');
  const tabTenantsInactiveBtn = document.querySelector('[data-tab-tenants="inactive"]');
  const badgeActiveTenantsCount = document.querySelector("[data-badge-active-tenants-count]");
  const badgeInactiveTenantsCount = document.querySelector("[data-badge-inactive-tenants-count]");
  const tabContentActive = document.querySelector('[data-tenants-tab-content="active"]');
  const tabContentInactive = document.querySelector('[data-tenants-tab-content="inactive"]');
  const activeTenantsList = document.querySelector("[data-active-tenants-list]");
  const activeTenantsEmpty = document.querySelector("[data-active-tenants-empty]");
  const inactiveTenantsList = document.querySelector("[data-inactive-tenants-list]");
  const inactiveTenantsEmpty = document.querySelector("[data-inactive-tenants-empty]");
  let activeTenantsTab = "active";

  const renderTenantsDirectory = () => {
    const all = rentOverviewCache || [];
    const active = all.filter((t) => t.status === "active");
    const inactive = all.filter((t) => t.status !== "active");

    if (badgeTenantsCount) badgeTenantsCount.textContent = `${active.length} active • ${inactive.length} ended`;
    if (tenantsHomeSubtitle) tenantsHomeSubtitle.textContent = `${active.length} active, ${inactive.length} ended tenancies`;
    if (tenantsHomeBadge) tenantsHomeBadge.textContent = `${active.length} active`;
    if (badgeActiveTenantsCount) badgeActiveTenantsCount.textContent = String(active.length);
    if (badgeInactiveTenantsCount) badgeInactiveTenantsCount.textContent = String(inactive.length);

    const q = (tenantsSearchInput?.value || "").trim().toLowerCase();

    const matchesQuery = (t) => {
      if (!q) return true;
      return (
        (t.tenant_name || "").toLowerCase().includes(q) ||
        (t.tenant_phone || "").toLowerCase().includes(q) ||
        (t.tenant_email || "").toLowerCase().includes(q) ||
        (t.property_name || "").toLowerCase().includes(q) ||
        (t.unit_name || "").toLowerCase().includes(q)
      );
    };

    const filteredActive = active.filter(matchesQuery);
    const filteredInactive = inactive.filter(matchesQuery);

    // Render Active List
    if (activeTenantsList) {
      if (!filteredActive.length) {
        activeTenantsList.replaceChildren();
        if (activeTenantsEmpty) activeTenantsEmpty.hidden = false;
      } else {
        if (activeTenantsEmpty) activeTenantsEmpty.hidden = true;
        activeTenantsList.innerHTML = filteredActive.map((t) => {
          const owed = computeRentMath(t).balance;
          const initial = esc((t.tenant_name || "T").slice(0, 1).toUpperCase());
          const sub = [t.tenant_phone, t.tenant_email, `Started ${formatDate(t.start_date)}`].filter(Boolean).map(esc).join(" • ");
          return `
            <div class="re-card-item" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;margin-bottom:8px;cursor:pointer;" data-rent-open="${t.tenancy_id || t.id}">
              <div style="display:flex;align-items:center;gap:12px;min-width:0;">
                <div class="customer-avatar" style="width:40px;height:40px;border-radius:10px;background:#e0f2fe;color:var(--color-blue);display:flex;align-items:center;justify-content:center;flex:0 0 auto;font-weight:800;font-size:0.95rem;">
                  ${initial}
                </div>
                <div style="min-width:0;text-align:left;">
                  <div style="font-weight:800;color:var(--color-navy);font-size:0.92rem;">${esc(t.tenant_name)}</div>
                  <div style="font-size:0.78rem;color:var(--color-blue);font-weight:700;margin:2px 0;">
                    ${esc(t.property_name)} • ${esc(t.unit_name)}
                    <span style="color:var(--color-muted);font-weight:500;">(${fmt(rentNow(t))}${chargeLabel(t.charge_type)})</span>
                  </div>
                  <div style="font-size:0.74rem;color:var(--color-muted);">${sub}</div>
                </div>
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex:0 0 auto;">
                <span class="badge-stock in-stock" style="font-size:0.72rem;">Active</span>
                <span style="font-size:0.76rem;font-weight:700;color:var(--color-navy);">Paid ${fmt(t.total_paid || 0)}</span>
                ${owed > 0 ? `<span style="font-size:0.74rem;font-weight:700;color:var(--color-danger,#ef4444);">Owes ${fmt(owed)}</span>` : ""}
              </div>
            </div>`;
        }).join("");
      }
    }

    // Render Inactive List
    if (inactiveTenantsList) {
      if (!filteredInactive.length) {
        inactiveTenantsList.replaceChildren();
        if (inactiveTenantsEmpty) inactiveTenantsEmpty.hidden = false;
      } else {
        if (inactiveTenantsEmpty) inactiveTenantsEmpty.hidden = true;
        inactiveTenantsList.innerHTML = filteredInactive.map((t) => {
          const owed = computeRentMath(t).balance;
          const initial = esc((t.tenant_name || "T").slice(0, 1).toUpperCase());
          const dates = [`Started ${formatDate(t.start_date)}`, t.end_date ? `Ended ${formatDate(t.end_date)}` : "Ended"].filter(Boolean).join(" → ");
          const sub = [t.tenant_phone, dates].filter(Boolean).map(esc).join(" • ");
          return `
            <div class="re-card-item" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;margin-bottom:8px;cursor:pointer;" data-rent-open="${t.tenancy_id || t.id}">
              <div style="display:flex;align-items:center;gap:12px;min-width:0;">
                <div class="customer-avatar" style="width:40px;height:40px;border-radius:10px;background:#f1f5f9;color:var(--color-muted);display:flex;align-items:center;justify-content:center;flex:0 0 auto;font-weight:800;font-size:0.95rem;">
                  ${initial}
                </div>
                <div style="min-width:0;text-align:left;">
                  <div style="font-weight:800;color:var(--color-navy);font-size:0.92rem;">${esc(t.tenant_name)}</div>
                  <div style="font-size:0.78rem;color:var(--color-muted);font-weight:600;margin:2px 0;">${esc(t.property_name)} • ${esc(t.unit_name)}</div>
                  <div style="font-size:0.74rem;color:var(--color-muted);">${sub}</div>
                </div>
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex:0 0 auto;">
                <span class="badge-stock out-of-stock" style="font-size:0.72rem;">Ended</span>
                <span style="font-size:0.76rem;font-weight:700;color:var(--color-muted);">Paid ${fmt(t.total_paid || 0)}</span>
                ${owed > 0 ? `<span style="font-size:0.74rem;font-weight:700;color:var(--color-danger,#ef4444);">Owes ${fmt(owed)}</span>` : ""}
              </div>
            </div>`;
        }).join("");
      }
    }
  };

  const switchTenantsTab = (tab) => {
    activeTenantsTab = tab;
    if (tab === "active") {
      if (tabTenantsActiveBtn) { tabTenantsActiveBtn.className = "btn btn-sm btn-primary"; }
      if (tabTenantsInactiveBtn) { tabTenantsInactiveBtn.className = "btn btn-sm btn-outline"; }
      if (tabContentActive) tabContentActive.hidden = false;
      if (tabContentInactive) tabContentInactive.hidden = true;
    } else {
      if (tabTenantsActiveBtn) { tabTenantsActiveBtn.className = "btn btn-sm btn-outline"; }
      if (tabTenantsInactiveBtn) { tabTenantsInactiveBtn.className = "btn btn-sm btn-primary"; }
      if (tabContentActive) tabContentActive.hidden = true;
      if (tabContentInactive) tabContentInactive.hidden = false;
    }
  };

  tabTenantsActiveBtn?.addEventListener("click", () => switchTenantsTab("active"));
  tabTenantsInactiveBtn?.addEventListener("click", () => switchTenantsTab("inactive"));
  tenantsSearchInput?.addEventListener("input", renderTenantsDirectory);

  openTenantsBtn?.addEventListener("click", () => {
    if (tenantsWorkspace) tenantsWorkspace.hidden = false;
    renderTenantsDirectory();
  });
  tenantsWorkspaceClose?.addEventListener("click", () => {
    closeWorkspace(tenantsWorkspace);
  });

  activeTenantsList?.addEventListener("click", (e) => {
    const id = e.target.closest("[data-rent-open]")?.dataset.rentOpen;
    if (id) openTenancyDetail(id);
  });
  inactiveTenantsList?.addEventListener("click", (e) => {
    const id = e.target.closest("[data-rent-open]")?.dataset.rentOpen;
    if (id) openTenancyDetail(id);
  });

  // ======================= UNIFIED LOAD =======================
  const loadAll = async () => {
    try {
      const data = await api({ query: "" });
      if (typeof data.sms_balance !== "undefined") currentSmsBalance = Number(data.sms_balance) || 0;
      if (data.landlord) currentLandlordContact = data.landlord;
      updateSummaryUI(data.summary);
      allUnits = data.units || [];
      archivedUnits = data.archived_units || [];
      archivedProperties = data.archived_properties || [];
      renderProperties(data.properties || []);
      renderArchivedProperties();
      renderUpcomingPayments(data.tenants || []);
      renderTenantsDirectory();
      renderTenancies(data.tenancies || []);
      renderHistory(data.payments || []);
      renderStaff(data.staff || []);
      renderLeasesEnding();
      refreshOpenScreens();
    } catch {
      /* offline fallback */
    }
  };

  // ======================= MODALS & FORMS =======================
  // 1. Property Form
  const propertyFormModal = document.querySelector("[data-property-form-modal]");
  const propertyForm = document.querySelector("[data-property-form]");
  const propertyFormTitle = document.querySelector("[data-property-form-title]");
  const propertyFormId = document.querySelector("[data-property-form-id]");
  const propertyFormError = document.querySelector("[data-property-form-error]");
  const propertyFormSubmit = document.querySelector("[data-property-form-submit]");

  const openPropertyForm = (p = null) => {
    propertyForm?.reset();
    if (propertyFormError) propertyFormError.hidden = true;
    if (propertyFormId) propertyFormId.value = p ? String(p.id) : "";
    if (propertyFormTitle) propertyFormTitle.textContent = p ? "Edit Property" : "Add Property";
    if (p && propertyForm) {
      propertyForm.elements.name.value = p.name || "";
      propertyForm.elements.location.value = p.location || "";
      propertyForm.elements.notes.value = p.notes || "";
    }
    const typeInput = propertyForm?.elements.type;
    if (typeInput) {
      const desiredType = p ? (p.type || "residential") : "residential";
      typeInput.value = desiredType;
      typeInput.setAttribute("value", desiredType);
      typeInput.dispatchEvent(new Event("change", { bubbles: true }));
    }
    if (propertyFormModal) propertyFormModal.hidden = false;
  };

  document.querySelectorAll("[data-open-create-property]").forEach((b) => b.addEventListener("click", () => openPropertyForm(null)));
  document.querySelector("[data-property-form-close]")?.addEventListener("click", () => { if (propertyFormModal) propertyFormModal.hidden = true; });

  propertyForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (propertyFormError) propertyFormError.hidden = true;
    const name = propertyForm.elements.name.value.trim();
    if (!name) { if (propertyFormError) { propertyFormError.textContent = "Property name is required."; propertyFormError.hidden = false; } return; }
    if (propertyFormSubmit) propertyFormSubmit.disabled = true;
    try {
      const id = propertyFormId.value;
      const b = new FormData();
      b.set("action", id ? "property_update" : "property_create");
      if (id) b.set("property_id", id);
      b.set("name", name);
      b.set("type", propertyForm.elements.type.value);
      b.set("location", propertyForm.elements.location.value.trim());
      b.set("notes", propertyForm.elements.notes.value.trim());
      const known = new Set(propertyCache.map((p) => String(p.id)));
      const d = await api({ body: b });
      await loadAll();
      if (propertyFormModal) propertyFormModal.hidden = true;
      // A new property has no units yet, so go straight to where they are added.
      const added = id ? null : (d.properties || []).find((p) => !known.has(String(p.id)));
      if (added) openPropertyDetail(added.id);
    } catch (err) { if (propertyFormError) { propertyFormError.textContent = err.message; propertyFormError.hidden = false; } }
    finally { if (propertyFormSubmit) propertyFormSubmit.disabled = false; }
  });

  // 2. Unit Form
  const unitFormModal = document.querySelector("[data-unit-form-modal]");
  const unitForm = document.querySelector("[data-unit-form]");
  const unitFormTitle = document.querySelector("[data-unit-form-title]");
  const unitFormId = document.querySelector("[data-unit-form-id]");
  const unitFormPropertyId = document.querySelector("[data-unit-form-property-id]");
  const unitFormPropertyName = document.querySelector("[data-unit-form-property-name]");
  const unitFormError = document.querySelector("[data-unit-form-error]");
  const unitFormSubmit = document.querySelector("[data-unit-form-submit]");
  const unitUtilitiesList = document.querySelector("[data-unit-utilities-list]");
  const unitAddUtilityBtn = document.querySelector("[data-unit-add-utility]");
  const unitAmenitiesQuick = document.querySelector("[data-unit-amenities-quick]");
  const unitAmenitiesCustom = document.querySelector("[data-unit-amenities-custom]");

  const renderUtilityRow = (name = "", val = "") => {
    const row = document.createElement("div");
    row.dataset.utilityRow = "";
    row.style.cssText = "display:grid;grid-template-columns:1fr 1fr 34px;gap:8px;align-items:center;";
    row.innerHTML = `
      <input type="text" data-utility-name aria-label="Name" placeholder="Name (e.g. LUKU)" value="${esc(name)}">
      <input type="text" data-utility-value aria-label="Number or account" placeholder="Number / Account" value="${esc(val)}">
      <button type="button" class="icon-button" data-utility-remove aria-label="Remove field" style="width:34px;height:34px;border:1px solid #fecaca;background:#fef2f2;border-radius:8px;">
        <svg viewBox="0 0 512 512" aria-hidden="true" style="width:14px;height:14px;color:var(--color-danger,#ef4444);"><path d="M112 112l288 288M400 112L112 400"/></svg>
      </button>`;
    row.querySelector("[data-utility-remove]")?.addEventListener("click", () => row.remove());
    return row;
  };

  unitAddUtilityBtn?.addEventListener("click", () => {
    if (unitUtilitiesList) {
      const row = renderUtilityRow("", "");
      unitUtilitiesList.appendChild(row);
      row.querySelector("[data-utility-name]")?.focus();
    }
  });

  unitAmenitiesQuick?.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-amenity-chip]");
    if (chip) chip.setAttribute("aria-pressed", String(chip.classList.toggle("active")));
  });

  const getSelectedAmenities = () => {
    const selected = [];
    unitAmenitiesQuick?.querySelectorAll("[data-amenity-chip].active").forEach((b) => {
      const val = b.dataset.amenityChip?.trim();
      if (val && !selected.includes(val)) selected.push(val);
    });
    if (unitAmenitiesCustom && unitAmenitiesCustom.value.trim()) {
      unitAmenitiesCustom.value.split(",").map((s) => s.trim()).filter(Boolean).forEach((s) => {
        if (!selected.includes(s)) selected.push(s);
      });
    }
    return selected;
  };

  const openUnitForm = (u = null) => {
    unitForm?.reset();
    if (unitFormError) unitFormError.hidden = true;
    if (unitFormId) unitFormId.value = u ? String(u.id) : "";
    if (unitFormPropertyId) unitFormPropertyId.value = String(currentProperty?.id || "");
    const propTitle = currentProperty?.name || "Property";
    if (unitFormPropertyName) {
      unitFormPropertyName.textContent = currentProperty ? `${currentProperty.name}${currentProperty.location ? ` (${currentProperty.location})` : ""}` : "-";
    }
    if (unitFormTitle) unitFormTitle.textContent = u ? `Edit Unit — ${propTitle}` : `Add Unit to ${propTitle}`;

    if (u && unitForm) {
      unitForm.elements.name.value = u.name || "";
      unitForm.elements.charge_type.value = u.charge_type || "monthly";
      unitForm.elements.rate.value = u.rate ? groupThousands(String(u.rate)) : "";
      unitForm.elements.notes.value = u.notes || "";
    }
    const rateHint = document.querySelector("[data-unit-rate-hint]");
    if (rateHint) rateHint.hidden = !(u && currentTenancyOf(u.id));
    if (unitFormModal) unitFormModal.hidden = false;
  };
  attachThousandsFormatting(unitForm?.elements.rate);

  document.querySelectorAll("[data-open-create-unit]").forEach((b) => b.addEventListener("click", () => { if (currentProperty) openUnitForm(null); }));
  document.querySelector("[data-unit-form-close]")?.addEventListener("click", () => { if (unitFormModal) unitFormModal.hidden = true; });

  unitForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (unitFormError) unitFormError.hidden = true;
    const name = unitForm.elements.name.value.trim();
    if (!name) { if (unitFormError) { unitFormError.textContent = "Unit name is required."; unitFormError.hidden = false; } return; }
    if (unitFormSubmit) unitFormSubmit.disabled = true;
    try {
      const id = unitFormId.value;
      const b = new FormData();
      b.set("action", id ? "unit_update" : "unit_create");
      if (id) b.set("unit_id", id);
      b.set("property_id", unitFormPropertyId.value);
      b.set("name", name);
      b.set("charge_type", unitForm.elements.charge_type.value);
      b.set("rate", String(num(unitForm.elements.rate.value)));
      b.set("notes", unitForm.elements.notes.value.trim());

      await api({ body: b });
      await loadAll();
      if (unitFormModal) unitFormModal.hidden = true;
    } catch (err) { if (unitFormError) { unitFormError.textContent = err.message; unitFormError.hidden = false; } }
    finally { if (unitFormSubmit) unitFormSubmit.disabled = false; }
  });

  // Property detail actions
  document.querySelector("[data-property-detail-close]")?.addEventListener("click", () => { closeWorkspace(propertyDetailWorkspace); loadAll(); });
  propertiesList?.addEventListener("click", (e) => {
    const id = e.target.closest("[data-prop-open]")?.dataset.propOpen;
    if (id) openPropertyDetail(id);
  });
  document.querySelector("[data-prop-edit]")?.addEventListener("click", () => currentProperty && openPropertyForm(currentProperty));
  document.querySelector("[data-prop-delete]")?.addEventListener("click", async () => {
    if (!currentProperty) return;
    // The server refuses this too, but offline that answer would only come after syncing.
    const living = tenancyCache.filter((t) => t.status === "active" && sameId(t.property_id, currentProperty.id)).length;
    const used = tenancyCache.some((t) => sameId(t.property_id, currentProperty.id));
    if (living) {
      await showAppModal("Archive property", `${living} tenant${living === 1 ? " is" : "s are"} still renting in "${currentProperty.name}". End ${living === 1 ? "that tenancy" : "those tenancies"} first, then archive the property.`);
      return;
    }
    const ok = await showConfirmModal({ title: used ? "Archive property" : "Remove property", message: used ? `Archive "${currentProperty.name}" and its units? Its tenants and payments are kept, and you can restore it later. Units that were never rented are deleted for good.` : `Remove "${currentProperty.name}" and its units? It was never rented, so it is deleted for good.`, confirmLabel: used ? "Archive" : "Remove", danger: true });
    if (!ok) return;
    try {
      const b = new FormData(); b.set("action", "property_delete"); b.set("property_id", String(currentProperty.id));
      await api({ body: b });
      closeWorkspace(propertyDetailWorkspace);
      await loadAll();
    } catch (err) { await showAppModal("Real Estate", err.message); }
  });

  propertyDetailWorkspace?.addEventListener("click", (e) => {
    const id = e.target.closest("[data-unit-open]")?.dataset.unitOpen;
    if (id) openUnitScreen(id);
  });
  document.querySelector("[data-archived-properties]")?.addEventListener("click", async (e) => {
    const button = e.target.closest("[data-prop-restore]");
    if (!button) return;
    button.disabled = true;
    try {
      await postAction({ action: "property_restore", property_id: button.dataset.propRestore });
      await loadAll();
    } catch (err) { button.disabled = false; await showAppModal("Real Estate", err.message); }
  });

  document.querySelector("[data-leases-ending]")?.addEventListener("click", (e) => {
    const row = e.target.closest("[data-lease-open]");
    if (!row) return;
    openPropertyDetail(row.dataset.property);
    openUnitScreen(row.dataset.leaseOpen);
  });

  // Three-dot menus, on the property and unit screens
  const reMenus = [...document.querySelectorAll("[data-re-menu]")].map((box) => ({ toggle: box.querySelector("[data-re-menu-toggle]"), list: box.querySelector("[role=menu]") }));
  const showMenu = ({ toggle, list }, open) => {
    list.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) list.querySelector("button").focus();
  };
  // Any click closes an open menu. A click on its own button opens it.
  document.addEventListener("click", (e) => reMenus.forEach((menu) => showMenu(menu, menu.toggle.contains(e.target) && menu.list.hidden)));
  reMenus.forEach((menu) => menu.list.addEventListener("keydown", (e) => {
    const items = [...menu.list.querySelectorAll("button")];
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) { e.preventDefault(); items[(items.indexOf(document.activeElement) + step + items.length) % items.length].focus(); }
    if (e.key === "Escape") { e.stopPropagation(); showMenu(menu, false); menu.toggle.focus(); }
  }));

  // Utilities and accounts, or amenities, of one unit
  const unitExtraModal = document.querySelector("[data-unit-extra-modal]");
  const unitExtraForm = document.querySelector("[data-unit-extra-form]");
  const unitExtraError = document.querySelector("[data-unit-extra-error]");
  let unitExtra = null;
  const openUnitExtra = (u, kind) => {
    unitExtra = { u, kind };
    unitExtraForm.reset();
    unitExtraError.hidden = true;
    document.querySelector("[data-unit-extra-title]").textContent = kind === "utilities" ? "Utilities & accounts" : "Amenities";
    unitExtraForm.querySelectorAll("[data-unit-extra-section]").forEach((el) => { el.hidden = el.dataset.unitExtraSection !== kind; });
    const utils = (Array.isArray(u.utilities) ? u.utilities : []).filter((x) => x && x.name && x.value);
    const rows = utils.length ? utils : ["LUKU", "Water Account", "Property No.", "Internet"].map((name) => ({ name, value: "" }));
    unitUtilitiesList.replaceChildren(...rows.map((x) => renderUtilityRow(x.name, x.value)));
    const amens = (Array.isArray(u.amenities) ? u.amenities : []).filter(Boolean);
    const chips = [...unitAmenitiesQuick.querySelectorAll("[data-amenity-chip]")];
    chips.forEach((b) => {
      b.classList.toggle("active", amens.includes(b.dataset.amenityChip));
      b.setAttribute("aria-pressed", String(b.classList.contains("active")));
    });
    unitAmenitiesCustom.value = amens.filter((a) => !chips.some((b) => b.dataset.amenityChip === a)).join(", ");
    unitExtraModal.hidden = false;
  };
  document.querySelector("[data-unit-extra-close]")?.addEventListener("click", () => { unitExtraModal.hidden = true; });
  unitExtraForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submit = unitExtraForm.querySelector("[data-unit-extra-submit]");
    const { u, kind } = unitExtra;
    unitExtraError.hidden = true;
    submit.disabled = true;
    try {
      let value = getSelectedAmenities();
      if (kind === "utilities") {
        value = [...unitUtilitiesList.querySelectorAll("[data-utility-row]")].map((row) => ({
          name: row.querySelector("[data-utility-name]").value.trim(),
          value: row.querySelector("[data-utility-value]").value.trim(),
        })).filter((x) => x.value);
        if (value.some((x) => !x.name)) throw new Error("Give each number a name, for example LUKU.");
      }
      await postAction({
        action: "unit_update", unit_id: u.id, property_id: u.property_id, name: u.name, charge_type: u.charge_type,
        rate: u.rate, notes: u.notes || "", [kind]: JSON.stringify(value),
      });
      await loadAll();
      unitExtraModal.hidden = true;
    } catch (err) { unitExtraError.textContent = err.message; unitExtraError.hidden = false; }
    finally { submit.disabled = false; }
  });

  // Unit screen actions
  document.querySelector("[data-unit-workspace-close]")?.addEventListener("click", () => { closeWorkspace(unitWorkspace); currentUnitId = null; });
  unitWorkspace?.querySelector(".re-tabs").addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const tabs = [...unitWorkspace.querySelectorAll("[data-unit-tab]")];
    const next = tabs[(tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length];
    next.focus();
    next.click();
  });
  unitWorkspace?.addEventListener("click", async (e) => {
    const button = e.target.closest("button");
    const u = currentUnit();
    if (!button || !u) return;
    const data = button.dataset;
    if (data.unitTab) { unitTab = data.unitTab; renderUnitScreen(); return; }
    if ("unitEdit" in data) { openUnitForm(u); return; }
    if (data.unitExtra) { openUnitExtra(u, data.unitExtra); return; }
    if (data.unitNewTenancy) { openTenancyForm(data.unitNewTenancy); return; }
    if (data.quickPay) { openRentForm(data.quickPay); return; }
    if (data.remindRent) { openRentReminder(data.remindRent); return; }
    if (data.rentOpen) { openTenancyDetail(data.rentOpen); return; }
    if (data.rateEdit) { openRateForm(tenancyCache.find((t) => sameId(t.id, data.rateEdit))); return; }
    if (data.depositEdit) { openDepositForm(tenancyCache.find((t) => sameId(t.id, data.depositEdit))); return; }
    if (data.leaseEdit) { openLeaseForm(tenancyCache.find((t) => sameId(t.id, data.leaseEdit))); return; }
    try {
      if (data.tenancyEnd) {
        const tenancy = tenancyCache.find((t) => sameId(t.id, data.tenancyEnd));
        const owed = tenancy ? computeRentMath({ ...tenancy, status: "ended", end_date: isoDate(new Date()) }).balance : 0;
        const ok = await showConfirmModal({
          title: "End tenancy",
          message: `End ${tenancy?.tenant_name || "this tenant"}'s tenancy today? ${owed > 0 ? `They will still owe ${fmt(owed)}, which you can record under Old tenants. ` : ""}${depositEndNote(tenancy)}The unit becomes vacant.`,
          confirmLabel: "End tenancy", danger: true,
        });
        if (!ok) return;
        await postAction({ action: "tenancy_end", tenancy_id: data.tenancyEnd });
        await loadAll();
        settleDepositAfterEnd(data.tenancyEnd);
      } else if (data.unitRestore) {
        await postAction({ action: "unit_restore", unit_id: data.unitRestore });
        await loadAll();
      } else if (data.unitDelete) {
        const used = unitTenancies(u.id).length > 0;
        const tenant = currentTenancyOf(u.id);
        if (tenant) {
          await showAppModal("Archive unit", `${tenant.tenant_name} is still renting "${u.name}". End the tenancy first, then archive the unit.`);
          return;
        }
        const ok = await showConfirmModal({
          title: used ? "Archive unit" : "Remove unit",
          message: used ? `Archive "${u.name}"? Its tenants and payments are kept, and you can restore it later.` : `Remove "${u.name}"? It was never rented, so it is deleted for good.`,
          confirmLabel: used ? "Archive" : "Remove", danger: true,
        });
        if (!ok) return;
        await postAction({ action: "unit_delete", unit_id: data.unitDelete });
        closeWorkspace(unitWorkspace);
        currentUnitId = null;
        await loadAll();
      }
    } catch (err) { await showAppModal("Real Estate", err.message); }
  });

  // Lease length buttons fill in the end date. A year from 1 January ends on 31 December.
  const setupLeaseChips = (form, startOf) => {
    if (!form) return () => {};
    const end = form.elements.end_date;
    let months = 0;
    const show = () => form.querySelectorAll("[data-months]").forEach((b) => b.classList.toggle("active", Number(b.dataset.months) === months));
    const fill = () => {
      const start = startOf();
      if (months && start) end.value = isoDate(addDays(addMonths(start, months), -1));
      show();
    };
    form.querySelector("[data-lease-chips]").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-months]");
      if (chip) { months = Number(chip.dataset.months); fill(); }
    });
    end.addEventListener("input", () => { months = 0; show(); });
    form.elements.start_date?.addEventListener("change", fill);
    return () => { months = 0; show(); };
  };

  // Lease end date: set, renew or clear
  const leaseFormModal = document.querySelector("[data-lease-form-modal]");
  const leaseForm = document.querySelector("[data-lease-form]");
  const leaseFormError = document.querySelector("[data-lease-form-error]");
  let leaseTenancy = null;
  // A renewal runs on from the day after the current lease.
  const resetLeaseChips = setupLeaseChips(leaseForm, () => {
    const end = parseDate(leaseTenancy?.end_date);
    return end ? addDays(end, 1) : parseDate(isoDate(new Date()));
  });
  const openLeaseForm = (tenancy) => {
    if (!tenancy || !leaseForm) return;
    leaseTenancy = tenancy;
    const lease = leaseInfo(tenancy);
    leaseForm.reset();
    resetLeaseChips();
    leaseFormError.hidden = true;
    document.querySelector("[data-lease-form-title]").textContent = lease ? "Renew lease" : "Set lease end";
    document.querySelector("[data-lease-form-label]").textContent = lease ? "New lease end" : "Lease ends";
    document.querySelector("[data-lease-form-info]").textContent = `${tenancy.tenant_name} • ${tenancy.property_name}, ${tenancy.unit_name}. ${lease ? `The lease ${lease.days < 0 ? "ended" : "ends"} on ${formatDate(tenancy.end_date)}.` : "No end date is set."}`;
    leaseForm.elements.end_date.value = tenancy.end_date || "";
    leaseFormModal.hidden = false;
  };
  document.querySelector("[data-lease-form-close]")?.addEventListener("click", () => { leaseFormModal.hidden = true; });
  leaseForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submit = leaseForm.querySelector("[data-lease-form-submit]");
    const end = leaseForm.elements.end_date.value;
    leaseFormError.hidden = true;
    submit.disabled = true;
    try {
      if (end && end < leaseTenancy.start_date) throw new Error("The lease cannot end before it starts.");
      await postAction({ action: "tenancy_lease", tenancy_id: leaseTenancy.id, end_date: end });
      await loadAll();
      if (!tenancyDetailWorkspace.hidden) await openTenancyDetail(leaseTenancy.id);
      leaseFormModal.hidden = true;
    } catch (err) { leaseFormError.textContent = err.message; leaseFormError.hidden = false; }
    finally { submit.disabled = false; }
  });

  // 3. Tenancy Form
  const tenancyFormModal = document.querySelector("[data-tenancy-form-modal]");
  const tenancyForm = document.querySelector("[data-tenancy-form]");
  const tenancyUnitWrap = document.querySelector("[data-tenancy-unit-select]");
  const tenancyUnitSel = document.querySelector("[data-tenancy-unit]");
  const tenancyUnitHint = document.querySelector("[data-tenancy-unit-hint]");
  const tenancyTenantWrap = document.querySelector("[data-tenancy-tenant-select]");
  const tenancyTenantSel = document.querySelector("[data-tenancy-tenant]");
  const newTenantFields = document.querySelector("[data-new-tenant-fields]");
  const newTenantName = document.querySelector("[data-new-tenant-name]");
  const newTenantPhone = document.querySelector("[data-new-tenant-phone]");
  const tenancyFormError = document.querySelector("[data-tenancy-form-error]");
  const tenancyFormSubmit = document.querySelector("[data-tenancy-form-submit]");
  let vacantUnitsCache = [];

  const resetTenancyChips = setupLeaseChips(tenancyForm, () => parseDate(tenancyForm.elements.start_date.value));
  const openTenancyForm = async (preselectedUnitId = "") => {
    tenancyForm?.reset();
    resetTenancyChips();
    if (tenancyFormError) tenancyFormError.hidden = true;
    if (newTenantFields) newTenantFields.hidden = true;
    if (tenancyForm) tenancyForm.elements.start_date.value = todayStr();
    if (tenancyFormModal) tenancyFormModal.hidden = false;
    try {
      const [unitsD, custD] = await Promise.all([
        api({ query: "?resource=units" }),
        fetch(`${getBasePath()}api/customers.php`).then((r) => r.json()).catch(() => ({ customers: [] })),
      ]);
      vacantUnitsCache = (unitsD.units || []).filter((u) => u.status === "vacant");
      if (preselectedUnitId && !vacantUnitsCache.some((u) => String(u.id) === String(preselectedUnitId))) {
        const fromProp = (currentProperty?.units || unitCache || []).find((u) => String(u.id) === String(preselectedUnitId));
        if (fromProp) {
          vacantUnitsCache.unshift({
            ...fromProp,
            property_name: fromProp.property_name || currentProperty?.name || "Unit",
          });
        }
      }
      const unitOptions = vacantUnitsCache.map((u) => ({
        value: String(u.id),
        label: `${u.property_name} — ${u.name} (${fmt(u.rate)}${chargeLabel(u.charge_type)})`,
      }));
      const selectedUnitVal = preselectedUnitId ? String(preselectedUnitId) : "";
      setSearchSelectOptions(tenancyUnitWrap, unitOptions, vacantUnitsCache.length ? "Choose a vacant unit..." : "No vacant units", selectedUnitVal);
      updateUnitHint();

      const customers = custD.customers || [];
      const tenantOptions = customers
        .map((c) => ({ value: String(c.id), label: `${c.full_name}${c.phone ? ` (${c.phone})` : ""}` }))
        .concat([{ value: "__new__", label: "➕ New tenant…" }]);
      setSearchSelectOptions(tenancyTenantWrap, tenantOptions, "Choose a tenant...", "");
      if (newTenantFields) newTenantFields.hidden = true;
    } catch { /* ignore */ }
  };
  const updateUnitHint = () => {
    const u = vacantUnitsCache.find((x) => String(x.id) === String(tenancyUnitSel?.value));
    if (tenancyUnitHint) tenancyUnitHint.textContent = u ? `Rent: ${fmt(u.rate)}${chargeLabel(u.charge_type)}` : "";
  };
  tenancyUnitSel?.addEventListener("change", updateUnitHint);
  tenancyTenantSel?.addEventListener("change", () => { if (newTenantFields) newTenantFields.hidden = tenancyTenantSel.value !== "__new__"; });
  if (tenancyForm?.elements.deposit) attachThousandsFormatting(tenancyForm.elements.deposit);

  document.querySelectorAll("[data-open-create-tenancy]").forEach((b) => b.addEventListener("click", openTenancyForm));
  document.querySelector("[data-tenancy-form-close]")?.addEventListener("click", () => { if (tenancyFormModal) tenancyFormModal.hidden = true; });

  tenanciesListEl?.addEventListener("click", async (e) => {
    const endId = e.target.closest("[data-tenancy-end]")?.dataset.tenancyEnd;
    if (endId) {
      e.stopPropagation();
      const ok = await showConfirmModal({ title: "End tenancy", message: `End this tenancy? ${depositEndNote(tenancyCache.find((t) => sameId(t.id, endId)))}The unit will be marked vacant.`, confirmLabel: "End tenancy", danger: true });
      if (!ok) return;
      try {
        const b = new FormData(); b.set("action", "tenancy_end"); b.set("tenancy_id", endId);
        await api({ body: b });
        await loadAll();
        settleDepositAfterEnd(endId);
      } catch (err) { await showAppModal("Real Estate", err.message); }
      return;
    }
    const openId = e.target.closest("[data-tenancy-open]")?.dataset.tenancyOpen;
    if (openId) openTenancyDetail(openId);
  });

  tenancyForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (tenancyFormError) tenancyFormError.hidden = true;
    const unitId = tenancyUnitSel?.value;
    if (!unitId) { if (tenancyFormError) { tenancyFormError.textContent = "Select a vacant unit."; tenancyFormError.hidden = false; } return; }
    if (tenancyFormSubmit) tenancyFormSubmit.disabled = true;
    try {
      const leaseEnd = tenancyForm.elements.end_date.value;
      // Checked first, so that a wrong date does not leave a new tenant behind without a tenancy.
      if (leaseEnd && leaseEnd < (tenancyForm.elements.start_date.value || todayStr())) throw new Error("The lease cannot end before it starts.");
      let customerId = tenancyTenantSel.value;
      if (customerId === "__new__") {
        const nm = newTenantName.value.trim();
        if (!nm) throw new Error("Enter the new tenant's name.");
        const nb = new FormData(); nb.set("action", "tenant_quick_create"); nb.set("full_name", nm); nb.set("phone", newTenantPhone.value.trim());
        const nd = await api({ body: nb });
        customerId = String(nd.customer.id);
      }
      if (!customerId) throw new Error("Select a tenant.");
      const b = new FormData();
      b.set("action", "tenancy_create");
      b.set("unit_id", unitId);
      b.set("customer_id", customerId);
      b.set("start_date", tenancyForm.elements.start_date.value || todayStr());
      b.set("end_date", leaseEnd);
      b.set("deposit", String(num(tenancyForm.elements.deposit?.value || 0)));
      b.set("notes", tenancyForm.elements.notes.value.trim());
      await api({ body: b });
      if (tenancyFormModal) tenancyFormModal.hidden = true;
      await loadAll();
    } catch (err) { if (tenancyFormError) { tenancyFormError.textContent = err.message; tenancyFormError.hidden = false; } }
    finally { if (tenancyFormSubmit) tenancyFormSubmit.disabled = false; }
  });

  // 4. Rent Form
  const rentFormModal = document.querySelector("[data-rent-form-modal]");
  const rentForm = document.querySelector("[data-rent-form]");
  const rentTenancyWrap = document.querySelector("[data-rent-tenancy-select]");
  const rentTenancySel = document.querySelector("[data-rent-tenancy]");
  const rentAccountWrap = document.querySelector("[data-rent-account-select]");
  const rentAccountSel = document.querySelector("[data-rent-account]");
  const rentPeriodCount = document.querySelector("[data-rent-period-count]");
  const rentPeriodLabel = document.querySelector("[data-rent-period-label]");
  const rentPeriodHint = document.querySelector("[data-rent-period-hint]");
  const rentAmountInput = document.querySelector("[data-rent-amount]");
  const rentFormError = document.querySelector("[data-rent-form-error]");
  const rentFormSubmit = document.querySelector("[data-rent-form-submit]");
  let activeTenanciesCache = []; // also ended ones that still owe rent

  const parseDate = (s) => { if (!s) return null; const d = new Date(`${s}T00:00:00`); return isNaN(d.getTime()) ? null : d; };
  const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const addMonths = (d, n) => { const r = new Date(d); const day = r.getDate(); r.setMonth(r.getMonth() + n); if (r.getDate() < day) r.setDate(0); return r; };
  const addDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
  const currentRentTenancy = () => activeTenanciesCache.find((x) => String(x.id) === String(rentTenancySel?.value));

  // Deposit: receive it, then return it, use it for rent owed or keep some.
  const depositModal = document.querySelector("[data-deposit-modal]");
  const depositForm = document.querySelector("[data-deposit-form]");
  const depositError = document.querySelector("[data-deposit-error]");
  const depositFields = depositForm?.elements;
  let depositTenancy = null;
  let depositMode = "receive";
  let returnTyped = false; // once typed, the amount to return is no longer worked out

  const showMoney = (value) => (value > 0 ? groupThousands(String(value)) : "");
  const depositEndNote = (t) => { const { held } = depositInfo(t); return held > 0 ? `You hold a deposit of ${fmt(held)}, which you can settle next. ` : ""; };
  const updateDepositHint = () => {
    const { held } = depositInfo(depositTenancy);
    if (depositMode === "receive") {
      const left = Math.round((num(depositFields.agreed.value) - held - num(depositFields.amount.value)) * 100) / 100;
      document.querySelector("[data-deposit-hint]").textContent = left > 0 ? `${fmt(left)} will still be to receive.` : (left < 0 ? "That is more than the agreed deposit." : "");
      return;
    }
    const used = num(depositFields.rent.value) + num(depositFields.kept.value);
    if (depositTenancy.status !== "active" && !returnTyped) depositFields.returned.value = showMoney(Math.round((held - used) * 100) / 100);
    const left = Math.round((held - used - num(depositFields.returned.value)) * 100) / 100;
    document.querySelector("[data-deposit-hint]").textContent = left < 0 ? `That is ${fmt(-left)} more than the deposit held.` : (left > 0 ? `${fmt(left)} stays held.` : "Nothing stays held after this.");
    document.querySelector("[data-deposit-reason]").hidden = !(num(depositFields.kept.value) > 0);
  };
  const setDepositMode = (mode) => {
    depositMode = mode;
    const t = depositTenancy;
    const { held, agreed, due, entries } = depositInfo(t);
    const owed = computeRentMath(t).balance;
    const closed = t.status !== "active" && held <= 0;
    returnTyped = false;
    depositError.hidden = true;
    depositForm.reset();
    depositFields.date.value = todayStr();
    depositFields.agreed.value = showMoney(agreed);
    depositFields.amount.value = showMoney(due);
    depositFields.rent.value = t.status === "active" ? "" : showMoney(Math.min(held, owed));
    document.querySelector("[data-deposit-owed]").textContent = owed > 0 ? `Owes ${fmt(owed)} rent` : "No rent owed";
    document.querySelector("[data-deposit-modes]").hidden = t.status !== "active" || held <= 0;
    document.querySelectorAll("[data-deposit-mode]").forEach((b) => { b.classList.toggle("active", b.dataset.depositMode === mode); b.setAttribute("aria-pressed", String(b.dataset.depositMode === mode)); });
    document.querySelector("[data-deposit-inputs]").hidden = closed;
    document.querySelector("[data-deposit-receive]").hidden = mode !== "receive";
    document.querySelector("[data-deposit-settle]").hidden = mode !== "settle";
    document.querySelector("[data-deposit-account-label]").textContent = mode === "receive" ? "Into account" : "Return from account";
    document.querySelector("[data-deposit-submit]").textContent = mode === "receive" ? "Save deposit" : "Settle deposit";
    const kinds = { received: "Received", returned: "Returned to tenant", rent: "Used for rent", kept: "Kept" };
    document.querySelector("[data-deposit-list-wrap]").hidden = !entries.length;
    document.querySelector("[data-deposit-list]").innerHTML = entries.map((d) => `
      <div class="re-lease">
        <span><small>${kinds[d.kind] || esc(d.kind)} • <time style="white-space:nowrap;">${formatDate(d.date)}</time>${d.account_name ? ` • ${esc(d.account_name)}` : ""}</small><strong>${fmt(d.amount)}</strong>${d.notes ? `<em>${esc(ZipooDates.text(d.notes))}</em>` : ""}</span>
        ${d.pending_sync ? "<em>Not sent yet</em>" : `<div class="re-lease-actions"><button type="button" class="btn btn-outline btn-sm" data-deposit-receipt="${d.id}">Receipt</button>
          <button type="button" class="btn btn-danger-outline btn-sm" data-deposit-remove="${d.id}">Remove</button></div>`}
      </div>`).join("");
    updateDepositHint();
  };
  const openDepositForm = async (tenancy) => {
    if (!tenancy || !depositForm) return;
    depositTenancy = tenancy;
    const { held, due, text } = depositInfo(tenancy);
    document.querySelector("[data-deposit-info]").textContent = `${tenancy.tenant_name} • ${tenancy.property_name}, ${tenancy.unit_name}. Deposit: ${text}.`;
    setDepositMode(tenancy.status !== "active" || (held > 0 && due <= 0) ? "settle" : "receive");
    const wrap = document.querySelector("[data-deposit-account-select]");
    const { accounts = [] } = await fetch(`${getBasePath()}api/accounts.php`).then((r) => r.json()).catch(() => ({}));
    setSearchSelectOptions(wrap, [...accounts.map((a) => ({ value: String(a.id), label: `${a.name} (${a.type_label})` })), { value: "none", label: "Do not change Bank & Cash" }],
      "Default account", String(accounts.find((a) => a.is_default)?.id || ""));
    depositModal.hidden = false;
  };
  const settleDepositAfterEnd = (id) => {
    const t = tenancyCache.find((x) => sameId(x.id, id));
    if (t && depositInfo(t).held > 0) openDepositForm(t);
  };
  const saveDeposit = async (body) => {
    const saved = await postAction({ tenancy_id: depositTenancy.id, ...body });
    await loadAll();
    if (!tenancyDetailWorkspace.hidden) await openTenancyDetail(depositTenancy.id);
    depositTenancy = tenancyCache.find((t) => sameId(t.id, depositTenancy.id)) || depositTenancy;
    return saved;
  };
  ["agreed", "amount", "rent", "kept", "returned"].forEach((name) => attachThousandsFormatting(depositFields?.[name]));
  depositForm?.addEventListener("input", (e) => {
    if (e.target.name === "returned") returnTyped = true;
    updateDepositHint();
  });
  document.querySelector("[data-deposit-close]")?.addEventListener("click", () => { depositModal.hidden = true; });
  document.querySelector("[data-deposit-modes]")?.addEventListener("click", (e) => {
    const mode = e.target.closest("[data-deposit-mode]")?.dataset.depositMode;
    if (mode) setDepositMode(mode);
  });
  document.querySelector("[data-deposit-list]")?.addEventListener("click", async (e) => {
    const button = e.target.closest("[data-deposit-remove]");
    const entry = button && depositInfo(depositTenancy).entries.find((d) => sameId(d.id, button.dataset.depositRemove));
    if (!entry) return;
    const effect = {
      received: "The money is taken back out of the account it went into.", returned: "The money goes back into the account it came from, and is held again.",
      rent: "The rent payment is deleted, and the money is held again.", kept: "The money is held again.",
    }[entry.kind];
    const ok = await showConfirmModal({ title: "Remove deposit entry", message: `Remove this entry of ${fmt(entry.amount)}? ${effect}`, confirmLabel: "Remove", danger: true });
    if (!ok) return;
    depositError.hidden = true;
    button.disabled = true;
    try {
      await saveDeposit({ action: "deposit_remove", entry_id: entry.id });
      openDepositForm(depositTenancy);
    } catch (err) { depositError.textContent = err.message; depositError.hidden = false; button.disabled = false; }
  });
  depositForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submit = document.querySelector("[data-deposit-submit]");
    const { held, agreed } = depositInfo(depositTenancy);
    const value = (name) => num(depositFields[name].value);
    const common = { date: depositFields.date.value || todayStr(), account_id: depositFields.account_id.value };
    depositError.hidden = true;
    submit.disabled = true;
    try {
      let saved;
      if (depositMode === "receive") {
        if (!(value("amount") > 0) && value("agreed") === agreed) throw new Error("Enter the amount received.");
        if (Math.round((held + value("amount")) * 100) > Math.round(value("agreed") * 100)) throw new Error("That is more than the agreed deposit.");
        saved = await saveDeposit({ action: "deposit_receive", agreed: value("agreed"), amount: value("amount"), ...common });
      } else {
        const total = value("rent") + value("kept") + value("returned");
        if (!(total > 0)) throw new Error("Enter how much to return, use for rent or keep.");
        if (Math.round(total * 100) > Math.round(held * 100)) throw new Error("That is more than the deposit held.");
        if (value("rent") > computeRentMath(depositTenancy).balance) throw new Error("That is more than the rent owed.");
        if (value("kept") > 0 && !depositFields.reason.value.trim()) throw new Error("Write why you are keeping part of the deposit.");
        saved = await saveDeposit({ action: "deposit_settle", rent: value("rent"), kept: value("kept"), reason: depositFields.reason.value.trim(), returned: value("returned"), ...common });
      }
      depositModal.hidden = true;
      // One saved offline has no number yet, so its receipt waits until it is sent.
      if (saved?.receipt_id) openReceipt(saved.receipt_id, "deposit");
    } catch (err) { depositError.textContent = err.message; depositError.hidden = false; }
    finally { submit.disabled = false; }
  });

  // Change rent: a new price from a date on. Earlier periods keep theirs.
  const rateFormModal = document.querySelector("[data-rate-form-modal]");
  const rateForm = document.querySelector("[data-rate-form]");
  const rateFormError = document.querySelector("[data-rate-form-error]");
  let rateTenancy = null;

  // A new rent starts with a period, so any other date moves to the next one.
  const rentChangeStart = (t, date) => {
    const start = parseDate(t.start_date);
    return isoDate(rentPeriodDate(start, rentPeriodsDue(start, addDays(parseDate(date), -1), t.charge_type), t.charge_type));
  };
  const updateRateHint = () => {
    const hint = document.querySelector("[data-rate-form-hint]");
    const t = rateTenancy;
    const rate = num(rateForm.elements.rate.value);
    const picked = rateForm.elements.from.value;
    hint.textContent = "";
    if (!(rate > 0) || !parseDate(picked) || picked <= t.start_date) return;
    const from = rentChangeStart(t, picked);
    const old = rentRateOn(t, from);
    const word = rentPeriodWord(t.charge_type);
    const later = rentRates(t).slice(1).find((x) => x.from > from);
    const before = computeRentMath(t);
    const after = computeRentMath({ ...t, rates: [...rentRates(t).filter((x, i) => i === 0 || x.from !== from), { from, rate }].sort((a, b) => (a.from < b.from ? -1 : 1)) });
    hint.textContent = [
      from !== picked ? `Starts on ${formatDate(from)}, when the next rent ${word} begins.` : "",
      rate === old ? "This is already the rent from then." : `${fmt(Math.abs(rate - old))} ${rate > old ? "more" : "less"} per ${word} from ${formatDate(from)}${later ? ` until ${formatDate(later.from)}` : ""}. Earlier ${word}s keep their rent.`,
      after.balance !== before.balance ? `Owes now changes from ${fmt(before.balance)} to ${fmt(after.balance)}.` : "",
      after.balance === 0 && after.expectedDateFormatted !== before.expectedDateFormatted ? `Rent already paid will last until ${after.paidUntilFormatted} instead of ${before.paidUntilFormatted}.` : "",
    ].filter(Boolean).join(" ");
  };
  const renderRateList = () => {
    const rates = rentRates(rateTenancy);
    document.querySelector("[data-rate-list]").innerHTML = rates.map((x, i) => `
      <div class="re-lease">
        <span><small>From ${formatDate(x.from)}</small><strong>${fmt(x.rate)}${chargeLabel(rateTenancy.charge_type)}</strong></span>
        ${i ? `<button type="button" class="btn btn-danger-outline btn-sm" data-rate-remove="${esc(x.from)}">Remove</button>` : ""}
      </div>`).reverse().join("");
    document.querySelector("[data-rate-list-wrap]").hidden = rates.length < 2;
  };
  const openRateForm = (tenancy) => {
    if (!tenancy || !rateForm) return;
    rateTenancy = tenancy;
    rateForm.reset();
    rateFormError.hidden = true;
    const math = computeRentMath(tenancy);
    const start = parseDate(tenancy.start_date);
    // The first period that has neither started nor been paid for.
    rateForm.elements.from.value = isoDate(rentPeriodDate(start, Math.max(1, math.periodsDue, math.periodsCovered), tenancy.charge_type));
    document.querySelector("[data-rate-form-info]").textContent = `${tenancy.tenant_name} • ${tenancy.property_name}, ${tenancy.unit_name}. The rent now is ${fmt(rentNow(tenancy))}${chargeLabel(tenancy.charge_type)}.`;
    renderRateList();
    updateRateHint();
    rateFormModal.hidden = false;
  };
  const saveRate = async (body) => {
    await postAction({ tenancy_id: rateTenancy.id, ...body });
    await loadAll();
    if (!tenancyDetailWorkspace.hidden) await openTenancyDetail(rateTenancy.id);
    rateTenancy = tenancyCache.find((t) => sameId(t.id, rateTenancy.id)) || rateTenancy;
  };
  attachThousandsFormatting(rateForm?.elements.rate);
  rateForm?.addEventListener("input", updateRateHint);
  document.querySelector("[data-rate-form-close]")?.addEventListener("click", () => { rateFormModal.hidden = true; });
  document.querySelector("[data-rate-list]")?.addEventListener("click", async (e) => {
    const button = e.target.closest("[data-rate-remove]");
    if (!button) return;
    const from = button.dataset.rateRemove;
    const after = computeRentMath({ ...rateTenancy, rates: rentRates(rateTenancy).filter((x, i) => i === 0 || x.from !== from) }).balance;
    const owes = computeRentMath(rateTenancy).balance;
    const ok = await showConfirmModal({
      title: "Remove rent change",
      message: `Remove the rent of ${fmt(rentRateOn(rateTenancy, from))} from ${formatDate(from)}? The rent before it continues.${after !== owes ? ` Owes now changes from ${fmt(owes)} to ${fmt(after)}.` : ""}`,
      confirmLabel: "Remove", danger: true,
    });
    if (!ok) return;
    rateFormError.hidden = true;
    button.disabled = true;
    try {
      await saveRate({ action: "tenancy_rate_remove", from });
      openRateForm(rateTenancy);
    } catch (err) { rateFormError.textContent = err.message; rateFormError.hidden = false; button.disabled = false; }
  });
  rateForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submit = rateForm.querySelector("[data-rate-form-submit]");
    const rate = num(rateForm.elements.rate.value);
    const picked = rateForm.elements.from.value;
    rateFormError.hidden = true;
    submit.disabled = true;
    try {
      if (!(rate > 0)) throw new Error("Enter the new rent.");
      if (!parseDate(picked)) throw new Error("Choose the date the new rent starts.");
      if (picked <= rateTenancy.start_date) throw new Error("Choose a date after the tenancy started.");
      const from = rentChangeStart(rateTenancy, picked);
      if (rentRateOn(rateTenancy, from) === rate) throw new Error("The rent is already that amount from then.");
      await saveRate({ action: "tenancy_rate", from, rate });
      rateFormModal.hidden = true;
    } catch (err) { rateFormError.textContent = err.message; rateFormError.hidden = false; }
    finally { submit.disabled = false; }
  });

  // The period a payment settles, counted on from what is already paid. The server works out the same one.
  const rentPeriodFor = (ten, amount) => {
    const start = parseDate(ten.start_date);
    if (!start || amount <= 0) return "";
    const steps = rentSteps(ten);
    const before = Math.round(num(ten.total_paid) * 100);
    const [first] = rentCovered(steps, before, 0);
    let [last, rest] = rentCovered(steps, before + Math.round(amount * 100), 0);
    const part = rest > 0 && rentCost(steps, last + 1) > rentCost(steps, last);
    if (part) last++;
    if (last <= first) return "";
    const from = rentPeriodDate(start, first, ten.charge_type);
    const to = addDays(rentPeriodDate(start, last, ten.charge_type), -1);
    return `${formatDate(from)} → ${formatDate(to)}${part ? " (part paid)" : ""}`;
  };
  const updateRentHint = () => {
    if (!rentPeriodHint) return;
    const ten = currentRentTenancy();
    const amount = num(rentAmountInput?.value);
    if (!ten) { rentPeriodHint.textContent = ""; return; }
    const owed = computeRentMath(ten).balance;
    const left = Math.max(0, owed - amount);
    const period = rentPeriodFor(ten, amount);
    rentPeriodHint.textContent = [
      owed > 0 ? `Owes ${fmt(owed)} now` : "Nothing owed now",
      period ? `Covers ${period}` : "",
      owed > 0 && amount > 0 ? (left > 0 ? `${fmt(left)} still owed after this` : "Fully paid after this") : "",
    ].filter(Boolean).join(" • ");
  };
  // What the next `count` periods cost, each at its own rent.
  const rentForPeriods = (ten, count) => {
    const steps = rentSteps(ten);
    const [first] = rentCovered(steps, Math.round(num(ten.total_paid) * 100), 0);
    return (rentCost(steps, first + count) - rentCost(steps, first)) / 100;
  };
  const onRentAmount = () => {
    const ten = currentRentTenancy();
    let count = 0;
    if (ten) {
      const steps = rentSteps(ten);
      const [first] = rentCovered(steps, Math.round(num(ten.total_paid) * 100), 0);
      const [last, rest] = rentCovered(steps, rentCost(steps, first) + Math.round(num(rentAmountInput.value) * 100), 0);
      if (!rest) count = last - first;
    }
    if (rentPeriodCount) rentPeriodCount.value = count > 0 ? String(count) : "";
    updateRentHint();
  };
  const onRentTenancyChange = () => {
    const ten = currentRentTenancy();
    if (rentPeriodLabel) rentPeriodLabel.textContent = { daily: "Days", yearly: "Years" }[ten?.charge_type] || "Months";
    if (rentAmountInput) rentAmountInput.value = ten ? groupThousands(String(computeRentMath(ten).balance || rentForPeriods(ten, 1))) : "";
    onRentAmount();
  };

  const openRentForm = async (preselectTenancyId = "") => {
    rentForm?.reset();
    if (rentFormError) rentFormError.hidden = true;
    if (rentForm) rentForm.elements.paid_date.value = todayStr();
    if (rentPeriodHint) rentPeriodHint.textContent = "";
    try {
      const [tenD, accRes] = await Promise.all([
        // The main load, not ?resource=tenancies: offline, that copy misses payments made since the form was last open.
        api({ query: "" }),
        fetch(`${getBasePath()}api/accounts.php`).then((r) => r.json()).catch(() => ({ accounts: [] })),
      ]);
      activeTenanciesCache = (tenD.tenancies || []).filter((t) => t.status === "active" || computeRentMath(t).balance > 0);
      const tenancyOptions = activeTenanciesCache.map((t) => ({
        value: String(t.id),
        label: `${t.tenant_name} — ${t.property_name}/${t.unit_name} (${fmt(rentNow(t))}${chargeLabel(t.charge_type)})${t.status === "active" ? "" : " • Ended"}`,
      }));
      const hasPreselect = preselectTenancyId && activeTenanciesCache.some((t) => String(t.id) === String(preselectTenancyId));
      const firstTenancy = hasPreselect ? String(preselectTenancyId) : (activeTenanciesCache[0] ? String(activeTenanciesCache[0].id) : "");
      setSearchSelectOptions(rentTenancyWrap, tenancyOptions, activeTenanciesCache.length ? "Choose a tenancy..." : "No active tenancies", firstTenancy);

      const accounts = accRes.accounts || [];
      const accountOptions = accounts.map((a) => ({ value: String(a.id), label: `${a.name} (${a.type_label})` }));
      const defaultAcc = accounts.find((a) => a.is_default);
      accountOptions.push({ value: "wallet", label: "Customer wallet (tenant's balance)" });
      setSearchSelectOptions(rentAccountWrap, accountOptions, "Default account", defaultAcc ? String(defaultAcc.id) : "");

      onRentTenancyChange();
    } catch { /* ignore */ }
    if (rentFormModal) rentFormModal.hidden = false;
  };

  rentTenancySel?.addEventListener("change", onRentTenancyChange);
  rentPeriodCount?.addEventListener("input", () => {
    const ten = currentRentTenancy();
    const count = Math.floor(num(rentPeriodCount.value));
    if (!ten || count <= 0 || !rentAmountInput) return;
    rentAmountInput.value = groupThousands(String(rentForPeriods(ten, count)));
    updateRentHint();
  });
  rentAmountInput?.addEventListener("input", () => {
    rentAmountInput.value = groupThousands(rentAmountInput.value);
    onRentAmount();
  });

  document.querySelectorAll("[data-open-record-rent]").forEach((b) => b.addEventListener("click", () => openRentForm()));
  document.querySelector("[data-rent-form-close]")?.addEventListener("click", () => { if (rentFormModal) rentFormModal.hidden = true; });

  // Open / Close Upcoming Payments Workspace
  document.querySelector("[data-open-upcoming-payments]")?.addEventListener("click", () => {
    if (upcomingPaymentsWorkspace) upcomingPaymentsWorkspace.hidden = false;
  });
  document.querySelector("[data-upcoming-payments-close]")?.addEventListener("click", () => {
    closeWorkspace(upcomingPaymentsWorkspace);
  });

  // Quick Collect or View Tenancy from Upcoming Payments list
  upcomingListEl?.addEventListener("click", (e) => {
    const quickPayId = e.target.closest("[data-quick-pay]")?.dataset.quickPay;
    if (quickPayId) {
      e.stopPropagation();
      openRentForm(quickPayId);
      return;
    }
    const remindId = e.target.closest("[data-remind-rent]")?.dataset.remindRent;
    if (remindId) {
      e.stopPropagation();
      openRentReminder(remindId);
      return;
    }
    const id = e.target.closest("[data-rent-open]")?.dataset.rentOpen;
    if (id) openTenancyDetail(id);
  });

  historyListEl?.addEventListener("click", (e) => {
    const id = e.target.closest("[data-rent-open]")?.dataset.rentOpen;
    if (id) openTenancyDetail(id);
  });

  rentForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (rentFormError) rentFormError.hidden = true;
    const tenancyId = rentTenancySel?.value;
    const amount = num(rentAmountInput ? rentAmountInput.value : rentForm.elements.amount.value);
    if (!tenancyId) { if (rentFormError) { rentFormError.textContent = "Select a tenancy."; rentFormError.hidden = false; } return; }
    if (amount <= 0) { if (rentFormError) { rentFormError.textContent = "Enter an amount greater than zero."; rentFormError.hidden = false; } return; }
    if (rentFormSubmit) rentFormSubmit.disabled = true;
    try {
      const b = new FormData();
      b.set("action", "rent_payment_create");
      b.set("tenancy_id", tenancyId);
      b.set("amount", String(amount));
      // Shown until an offline payment is sent. The server works out the period itself.
      const ten = currentRentTenancy();
      b.set("period_label", ten ? rentPeriodFor(ten, amount) : "");
      b.set("paid_date", rentForm.elements.paid_date.value || todayStr());
      if (rentAccountSel?.value) b.set("account_id", rentAccountSel.value);
      b.set("notes", rentForm.elements.notes.value.trim());
      const saved = await api({ body: b });
      if (rentFormModal) rentFormModal.hidden = true;
      // A payment saved offline has no number yet, so its receipt waits until it is sent.
      if (saved?.payment_id) openReceipt(saved.payment_id);
      await loadAll();
      if (tenancyDetailWorkspace && !tenancyDetailWorkspace.hidden) await openTenancyDetail(tenancyId);
    } catch (err) { if (rentFormError) { rentFormError.textContent = err.message; rentFormError.hidden = false; } }
    finally { if (rentFormSubmit) rentFormSubmit.disabled = false; }
  });

  // Rent and deposit receipts: preview, print, and share or download as a PDF
  const receiptModal = document.querySelector("[data-receipt-modal]");
  const receiptNote = document.querySelector("[data-receipt-note]");
  const receiptFrame = document.querySelector("[data-receipt-frame]");
  const receiptPrint = document.querySelector("[data-receipt-print]");
  const receiptShare = document.querySelector("[data-receipt-share]");
  const receiptRoll = document.querySelector("[data-receipt-roll]");
  // Phones cannot show a PDF inside a page, so they preview the same document as a web page.
  const showsPdf = navigator.pdfViewerEnabled === true;
  let receiptRun = 0;
  let receiptUrls = [];
  let printFrame = null;
  let rollFrame = null;
  let receiptFile = null;
  let receiptTitle = "";
  let receiptId = 0;
  let receiptKey = "payment_id";
  const receiptTerms = document.querySelector("[data-receipt-terms]");
  const receiptEmail = document.querySelector("[data-receipt-email]");
  const receiptEmailForm = document.querySelector("[data-receipt-email-form]");
  const receiptEmailNote = document.querySelector("[data-receipt-email-note]");
  const emailNote = (text, isError = false) => {
    receiptEmailNote.textContent = text;
    receiptEmailNote.hidden = !text;
    receiptEmailNote.classList.toggle("is-error", isError);
  };
  const canShareFile = (file) => { try { return !!navigator.canShare?.({ files: [file] }); } catch { return false; } };
  const closeReceipt = () => {
    receiptRun += 1;
    receiptModal.hidden = true;
    receiptFrame.removeAttribute("src");
    receiptUrls.forEach((url) => URL.revokeObjectURL(url));
    receiptUrls = [];
    printFrame?.remove();
    rollFrame?.remove();
    printFrame = rollFrame = null;
    receiptFile = null;
  };
  const receiptBlobUrl = (blob) => { const url = URL.createObjectURL(blob); receiptUrls.push(url); return url; };
  // Resolves with a frame that is ready to print.
  const makePrintFrame = (blob) => new Promise((resolve) => {
    const frame = document.createElement("iframe");
    frame.className = "re-print-frame";
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    frame.onload = () => resolve(frame);
    frame.src = receiptBlobUrl(blob);
    document.body.append(frame);
  });
  const printReceipt = (frame) => { frame?.contentWindow.focus(); frame?.contentWindow.print(); };
  const openReceipt = async (id, kind = "rent") => {
    if (!receiptModal) return;
    closeReceipt();
    const deposit = kind === "deposit";
    receiptTitle = deposit ? "Deposit receipt" : "Rent receipt";
    document.querySelector("[data-receipt-title]").textContent = receiptTitle;
    receiptFrame.title = receiptTitle;
    receiptId = id;
    receiptKey = deposit ? "deposit_id" : "payment_id";
    receiptTerms.style.visibility = deposit ? "hidden" : "";
    const run = receiptRun;
    const note = (text) => { receiptNote.textContent = text; receiptNote.hidden = !text; };
    receiptFrame.hidden = true;
    receiptPrint.disabled = true;
    receiptShare.disabled = true;
    receiptRoll.hidden = true;
    receiptEmail.disabled = true;
    receiptEmailForm.hidden = true;
    receiptEmailForm.elements.email.value = "";
    receiptEmailForm.querySelector("button").disabled = false;
    emailNote("");
    receiptShare.textContent = "Download PDF";
    receiptModal.hidden = false;
    // Offline records have temporary numbers from 1000000000000 up (offline.js).
    if (Number(id) >= 1000000000000) { note("This payment was saved offline. Its receipt will be ready once it has synced."); return; }
    note("Preparing the receipt...");
    const load = async (format, type) => {
      const res = await fetch(`/api/realestate.php?resource=receipt&${receiptKey}=${encodeURIComponent(id)}&format=${format}`, { cache: "no-store" });
      if (res.ok && (res.headers.get("Content-Type") || "").includes(type)) return { blob: await res.blob(), roll: res.headers.get("X-Receipt-Roll") === "1", email: decodeURIComponent(res.headers.get("X-Receipt-Email") || "") };
      const data = await res.json().catch(() => ({}));
      throw new Error(res.status === 503 || data.offline || res.ok ? "Receipts need an internet connection. The record is saved, so you can open its receipt later." : (data.message || "Could not prepare the receipt."));
    };
    // The PDF is fetched ahead, because phones only allow sharing straight after a tap.
    const pdf = load("pdf", "application/pdf");
    pdf.catch(() => {});
    try {
      const { blob: page } = await load("html", "text/html");
      if (run !== receiptRun) return;
      const show = (blob, view = "") => { receiptFrame.src = receiptBlobUrl(blob) + view; receiptFrame.hidden = false; note(""); };
      if (!showsPdf) show(page);
      const frame = await makePrintFrame(page);
      if (run !== receiptRun) { frame.remove(); return; }
      printFrame = frame;
      receiptPrint.disabled = false;
      const { blob, roll, email } = await pdf;
      if (run !== receiptRun) return;
      if (showsPdf) show(blob, "#toolbar=0&navpanes=0&view=FitH");
      receiptFile = new File([blob], `${deposit ? "deposit" : "rent"}-receipt-${id}.pdf`, { type: "application/pdf" });
      receiptShare.textContent = canShareFile(receiptFile) ? "Share" : "Download PDF";
      receiptShare.disabled = false;
      receiptEmailForm.elements.email.value = email;
      receiptEmail.disabled = false;
      if (roll) {
        const slip = await makePrintFrame((await load("roll", "text/html")).blob);
        if (run !== receiptRun) { slip.remove(); return; }
        rollFrame = slip;
        receiptRoll.hidden = false;
      }
    } catch (err) { if (run === receiptRun) note(err.message); }
  };
  document.querySelector("[data-receipt-close]")?.addEventListener("click", closeReceipt);
  receiptModal?.addEventListener("click", (e) => { if (e.target === receiptModal) closeReceipt(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && receiptModal && !receiptModal.hidden && termsModal.hidden) closeReceipt(); });
  receiptPrint?.addEventListener("click", () => printReceipt(printFrame));
  receiptRoll?.addEventListener("click", () => printReceipt(rollFrame));

  receiptEmail?.addEventListener("click", () => {
    receiptEmailForm.hidden = !receiptEmailForm.hidden;
    emailNote("");
    if (!receiptEmailForm.hidden) receiptEmailForm.elements.email.focus();
  });
  receiptEmailForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const box = receiptEmailForm.elements.email;
    const send = receiptEmailForm.querySelector("button");
    box.value = box.value.trim();
    if (!box.value || !box.checkValidity()) { emailNote("Enter a valid email address.", true); box.focus(); return; }
    const run = receiptRun;
    send.disabled = true;
    emailNote("Sending...");
    try {
      const { message } = await postAction({ action: "receipt_email", [receiptKey]: receiptId, email: box.value });
      if (run !== receiptRun) return;
      receiptEmailForm.hidden = true;
      emailNote(message);
    } catch (err) { if (run === receiptRun) emailNote(err.message, true); }
    if (run === receiptRun) send.disabled = false;
  });

  // The wording of rent contracts, for all of them or for one tenant. Admins only.
  const termsModal = document.querySelector("[data-terms-modal]");
  const termsForm = document.querySelector("[data-terms-form]");
  const termsError = document.querySelector("[data-terms-error]");
  const termsButtons = [document.querySelector("[data-terms-submit]"), document.querySelector("[data-terms-standard]")];
  const termsFields = termsForm ? ["title", "heading", "owner", "owner_phone", "intro", "terms"].map((name) => termsForm.elements[name]) : [];
  const fillTerms = (text) => termsFields.forEach((field) => { field.value = text?.[field.name] || ""; });
  const typedTerms = () => Object.fromEntries(termsFields.map((field) => [field.name, field.value]));
  // What each scope says now, and the wording its second button puts back.
  let terms = null;
  let termsScope = "all";
  const showTerms = (scope) => {
    termsScope = scope;
    const one = scope === "tenant";
    document.querySelectorAll("[data-terms-scope]").forEach((b) => { b.classList.toggle("active", b.dataset.termsScope === scope); b.setAttribute("aria-pressed", String(b.dataset.termsScope === scope)); });
    const who = document.querySelector("[data-terms-tenant]");
    who.hidden = !one;
    who.textContent = one ? `${terms.name} • ${terms.unit}` : "";
    document.querySelector("[data-terms-info]").textContent = one
      ? (terms.own ? "This tenant has their own contract wording. Changes here do not touch other contracts." : "This tenant uses the wording for all contracts. Changes here are for this tenant only.")
      : "This prints on every rent contract, except where a tenant has their own wording. Old contracts you print again change too, but signed copies do not.";
    fillTerms(terms.text[scope]);
    termsButtons[0].textContent = one ? "Save for this tenant" : "Save for all contracts";
    termsButtons[1].textContent = one ? "Use the wording for all contracts" : "Put back the standard contract";
  };
  const termsProblem = (text) => { termsError.textContent = text; termsError.hidden = !text; };
  document.querySelectorAll("[data-terms-edit]").forEach((button) => button.addEventListener("click", async () => {
    const fromReceipt = button === receiptTerms;
    const scopes = document.querySelector("[data-terms-scopes]");
    terms = { text: {}, back: {} };
    showTerms("all");
    scopes.hidden = true;
    termsProblem("");
    // Nothing can be saved until the present wording is on screen.
    [...termsFields, ...termsButtons].forEach((x) => { x.disabled = true; });
    termsModal.hidden = false;
    termsForm.scrollTop = 0;
    try {
      const res = await fetch(`/api/realestate.php?resource=contract_text${fromReceipt ? `&payment_id=${encodeURIComponent(receiptId)}` : ""}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.text) throw new Error(data.offline ? "" : data.message);
      const { tenant } = data;
      terms = { ...tenant, text: { all: data.text, tenant: tenant?.text }, back: { all: data.standard, tenant: data.text } };
      scopes.hidden = !tenant;
      showTerms(tenant ? "tenant" : "all");
      [...termsFields, ...termsButtons].forEach((x) => { x.disabled = false; });
    } catch (err) { termsProblem((err instanceof SyntaxError || err instanceof TypeError ? "" : err.message) || "Editing the contract needs an internet connection."); }
  }));
  document.querySelector("[data-terms-close]")?.addEventListener("click", () => { termsModal.hidden = true; });
  document.querySelector("[data-terms-standard]")?.addEventListener("click", () => { fillTerms(terms.back[termsScope]); });
  document.querySelector("[data-terms-scopes]")?.addEventListener("click", (e) => {
    const scope = e.target.closest("[data-terms-scope]")?.dataset.termsScope;
    if (!scope || scope === termsScope) return;
    // Keeps what was typed when switching to the other one and back.
    terms.text[termsScope] = typedTerms();
    termsProblem("");
    showTerms(scope);
  });
  termsForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    termsProblem("");
    termsButtons.forEach((x) => { x.disabled = true; });
    try {
      await postAction({ action: "contract_text", ...typedTerms(), ...(termsScope === "tenant" ? { payment_id: receiptId } : {}) });
      termsModal.hidden = true;
      if (!receiptModal.hidden) openReceipt(receiptId);
    } catch (err) { termsProblem(err.message); }
    termsButtons.forEach((x) => { x.disabled = false; });
  });
  receiptShare?.addEventListener("click", async () => {
    if (!receiptFile) return;
    if (canShareFile(receiptFile)) {
      try { await navigator.share({ files: [receiptFile], title: receiptTitle }); return; }
      catch (err) { if (err.name === "AbortError") return; }
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(receiptFile);
    link.download = receiptFile.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  });
  document.addEventListener("click", (e) => {
    const id = e.target.closest("[data-rent-receipt]")?.dataset.rentReceipt;
    if (id) openReceipt(id);
    const depositId = e.target.closest("[data-deposit-receipt]")?.dataset.depositReceipt;
    if (depositId) openReceipt(depositId, "deposit");
  });

  // 5. Tenancy Detail (Info + Payments)
  const tenancyDetailWorkspace = document.querySelector("[data-tenancy-detail-workspace]");
  const tdTitle = document.querySelector("[data-tenancy-detail-title]");
  const tdTenant = document.querySelector("[data-td-tenant]");
  const tdStatus = document.querySelector("[data-td-status]");
  const tdMeta = document.querySelector("[data-td-meta]");
  const tdRate = document.querySelector("[data-td-rate]");
  const tdTotal = document.querySelector("[data-td-total]");
  const tdPaidUntil = document.querySelector("[data-td-paiduntil]");
  const tdRemaining = document.querySelector("[data-td-remaining]");
  const tdRecordBtn = document.querySelector("[data-td-record]");
  const tdEndBtn = document.querySelector("[data-td-end]");
  const tdPayments = document.querySelector("[data-td-payments]");
  const tdPaymentsEmpty = document.querySelector("[data-td-payments-empty]");
  const tdPaymentsAll = document.querySelector("[data-td-payments-all]");
  let currentTenancyDetail = null;
  let showAllPayments = false;

  const renderTenancyDetail = (t) => {
    if (!sameId(currentTenancyDetail?.id, t.id)) showAllPayments = false;
    currentTenancyDetail = t;
    const active = t.status === "active";
    if (tdTitle) tdTitle.textContent = t.tenant_name;
    if (tdTenant) tdTenant.textContent = t.tenant_name;
    if (tdStatus) { tdStatus.textContent = active ? "Active" : "Ended"; tdStatus.className = `badge-stock ${active ? "in-stock" : "out-of-stock"}`; }
    if (tdMeta) tdMeta.textContent = [`${t.property_name} • ${t.unit_name}`, t.tenant_phone, `from ${formatDate(t.start_date)}`, active ? (t.end_date ? `lease ends ${formatDate(t.end_date)}` : "") : (t.end_date ? `left ${formatDate(t.end_date)}` : "")].filter(Boolean).join(" • ");
    if (tdRate) tdRate.textContent = `${fmt(rentNow(t))}${chargeLabel(t.charge_type)}`;
    const tdRateNext = document.querySelector("[data-td-rate-next]");
    const change = active ? nextRentChange(t) : null;
    if (tdRateNext) { tdRateNext.hidden = !change; tdRateNext.textContent = change ? `${fmt(change.rate)} from ${formatDate(change.from)}` : ""; }
    const deposit = depositInfo(t);
    const tdDeposit = document.querySelector("[data-td-deposit]");
    if (tdDeposit) tdDeposit.textContent = deposit.text;
    const tdDepositNote = document.querySelector("[data-td-deposit-note]");
    if (tdDepositNote) { tdDepositNote.hidden = !deposit.note; tdDepositNote.textContent = deposit.note; }
    const tdDepositBtn = document.querySelector("[data-td-deposit-edit]");
    if (tdDepositBtn) { tdDepositBtn.hidden = !active && !deposit.entries.length; tdDepositBtn.textContent = `${deposit.button} deposit`; }
    const tdRentBtn = document.querySelector("[data-td-rent-change]");
    if (tdRentBtn) tdRentBtn.hidden = !active;
    if (tdTotal) tdTotal.textContent = fmt(t.total_paid || 0);
    const tdNextPayment = document.querySelector("[data-td-next-payment]");
    const math = computeRentMath(t);
    if (tdPaidUntil) tdPaidUntil.textContent = math.paidUntilFormatted;
    const tdBalance = document.querySelector("[data-td-balance]");
    if (tdBalance) {
      tdBalance.textContent = fmt(math.balance);
      tdBalance.style.color = math.balance > 0 ? "var(--color-danger,#ef4444)" : "";
    }
    if (tdRemaining) {
      tdRemaining.textContent = active ? math.statusText : "Ended";
      if (tdNextPayment) {
        tdNextPayment.textContent = active ? math.nextPaymentText : "Tenancy ended";
      }
    }
    if (tdRecordBtn) tdRecordBtn.hidden = !active && !(math.balance > 0);
    if (tdEndBtn) tdEndBtn.hidden = !active;
    const tdLeaseBtn = document.querySelector("[data-td-lease]");
    if (tdLeaseBtn) { tdLeaseBtn.hidden = !active; tdLeaseBtn.textContent = t.end_date ? "Renew lease" : "Set lease end"; }

    // Unit Utilities & Amenities in Tenancy Detail
    const tdUnitDetails = document.querySelector("[data-td-unit-details]");
    const tdUtilsWrap = document.querySelector("[data-td-utilities-wrap]");
    const tdUtilsList = document.querySelector("[data-td-utilities-list]");
    const tdAmensWrap = document.querySelector("[data-td-amenities-wrap]");
    const tdAmensList = document.querySelector("[data-td-amenities-list]");
    const utils = Array.isArray(t.unit_utilities) ? t.unit_utilities.filter((x) => x && x.name && x.value) : [];
    const amens = Array.isArray(t.unit_amenities) ? t.unit_amenities.filter(Boolean) : [];
    if (tdUnitDetails) {
      if (utils.length || amens.length) {
        tdUnitDetails.hidden = false;
        if (tdUtilsWrap && tdUtilsList) {
          tdUtilsWrap.hidden = !utils.length;
          tdUtilsList.innerHTML = utils.map((x) => `
            <div style="background:#fff;border:1px solid var(--color-line);border-radius:8px;padding:6px 10px;">
              <div style="font-size:0.7rem;color:var(--color-muted);font-weight:700;text-transform:uppercase;">${esc(x.name)}</div>
              <div style="font-size:0.85rem;font-weight:700;color:var(--color-navy);word-break:break-all;">${esc(x.value)}</div>
            </div>`).join("");
        }
        if (tdAmensWrap && tdAmensList) {
          tdAmensWrap.hidden = !amens.length;
          tdAmensList.innerHTML = amens.map((a) => `<span style="padding:2px 8px;background:#e0f2fe;color:#0369a1;border-radius:6px;font-size:0.75rem;font-weight:600;">${esc(a)}</span>`).join("");
        }
      } else {
        tdUnitDetails.hidden = true;
      }
    }

    // Newest first. Only the latest shows until the person asks for the rest.
    const list = t.payments || [];
    if (tdPaymentsAll) {
      tdPaymentsAll.hidden = list.length < 2;
      tdPaymentsAll.textContent = showAllPayments ? "Show latest only" : `Show all payments (${list.length})`;
      tdPaymentsAll.setAttribute("aria-expanded", String(showAllPayments));
    }
    if (!list.length) { if (tdPayments) tdPayments.replaceChildren(); if (tdPaymentsEmpty) tdPaymentsEmpty.hidden = false; return; }
    if (tdPaymentsEmpty) tdPaymentsEmpty.hidden = true;
    if (tdPayments) {
      tdPayments.innerHTML = (showAllPayments ? list : list.slice(0, 1)).map((pmt) => {
        const period = ZipooDates.text(pmt.period_label);
        const sub = [period, `paid ${formatDate(pmt.paid_date)}`, pmt.account_name].filter(Boolean).map(esc).join(" • ");
        return `
          <div class="td-payment">
            <strong>${fmt(pmt.amount)}</strong>
            <span class="td-meta">${sub}</span>
            <button type="button" class="btn btn-outline btn-sm" data-rent-receipt="${pmt.id}">Receipt</button>
            <button type="button" class="btn btn-danger-outline btn-sm" data-td-payment-delete="${pmt.id}" aria-label="Delete">${svgMarkup("close", { size: 14 })}</button>
          </div>`;
      }).join("");
    }
  };

  const openTenancyDetail = async (id) => {
    try {
      const d = await api({ query: `?resource=tenancy&id=${encodeURIComponent(id)}` });
      renderTenancyDetail(d.tenancy);
      if (tenancyDetailWorkspace) tenancyDetailWorkspace.hidden = false;
    } catch (err) { await showAppModal("Real Estate", err.message); }
  };

  tdPaymentsAll?.addEventListener("click", () => {
    showAllPayments = !showAllPayments;
    renderTenancyDetail(currentTenancyDetail);
  });
  document.querySelector("[data-tenancy-detail-close]")?.addEventListener("click", () => {
    showAllPayments = false;
    closeWorkspace(tenancyDetailWorkspace);
    loadAll();
  });
  tdRecordBtn?.addEventListener("click", () => { if (currentTenancyDetail) openRentForm(String(currentTenancyDetail.id)); });
  document.querySelector("[data-td-deposit-edit]")?.addEventListener("click", () => openDepositForm(currentTenancyDetail));
  document.querySelector("[data-td-rent-change]")?.addEventListener("click", () => openRateForm(currentTenancyDetail));
  document.querySelector("[data-td-lease]")?.addEventListener("click", () => openLeaseForm(currentTenancyDetail));
  tdEndBtn?.addEventListener("click", async () => {
    if (!currentTenancyDetail) return;
    const ok = await showConfirmModal({ title: "End tenancy", message: `End this tenancy? ${depositEndNote(currentTenancyDetail)}The unit will be marked vacant.`, confirmLabel: "End tenancy", danger: true });
    if (!ok) return;
    try {
      const b = new FormData(); b.set("action", "tenancy_end"); b.set("tenancy_id", String(currentTenancyDetail.id));
      await api({ body: b });
      await openTenancyDetail(currentTenancyDetail.id);
      await loadAll();
      settleDepositAfterEnd(currentTenancyDetail.id);
    } catch (err) { await showAppModal("Real Estate", err.message); }
  });
  tdPayments?.addEventListener("click", async (e) => {
    const delId = e.target.closest("[data-td-payment-delete]")?.dataset.tdPaymentDelete;
    if (!delId || !currentTenancyDetail) return;
    const ok = await showConfirmModal({ title: "Delete rent payment", message: "Delete this payment? It will be removed from the account balance too.", confirmLabel: "Delete", danger: true });
    if (!ok) return;
    try {
      const b = new FormData(); b.set("action", "rent_payment_delete"); b.set("payment_id", delId);
      await api({ body: b });
      await openTenancyDetail(currentTenancyDetail.id);
      loadAll();
    } catch (err) { await showAppModal("Real Estate", err.message); }
  });

  // 6. Staff Form
  const staffFormModal = document.querySelector("[data-staff-form-modal]");
  const staffForm = document.querySelector("[data-staff-form]");
  const staffFormTitle = document.querySelector("[data-staff-form-title]");
  const staffFormId = document.querySelector("[data-staff-form-id]");
  const staffRoleWrap = document.querySelector("[data-staff-role-select]");
  const staffRoleSel = document.querySelector("[data-staff-role]");
  const staffPropertyWrap = document.querySelector("[data-staff-property-select]");
  const staffPropertySel = document.querySelector("[data-staff-property]");
  const staffFormError = document.querySelector("[data-staff-form-error]");
  const staffFormSubmit = document.querySelector("[data-staff-form-submit]");

  const openStaffForm = async (s = null) => {
    staffForm?.reset();
    if (staffFormError) staffFormError.hidden = true;
    if (staffFormId) staffFormId.value = s ? String(s.id) : "";
    if (staffFormTitle) staffFormTitle.textContent = s ? "Edit Staff" : "Add Staff";
    if (s && staffForm) {
      staffForm.elements.name.value = s.name || "";
      staffForm.elements.phone.value = s.phone || "";
      staffForm.elements.notes.value = s.notes || "";
    }
    const roleVal = s ? (s.role || "caretaker") : "caretaker";
    if (staffRoleSel) {
      staffRoleSel.value = roleVal;
      staffRoleSel.setAttribute("value", roleVal);
      staffRoleSel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    try {
      const d = await api({ query: "?resource=properties" });
      const propOptions = [{ value: "", label: "— None —" }].concat((d.properties || []).map((p) => ({ value: String(p.id), label: p.name })));
      setSearchSelectOptions(staffPropertyWrap, propOptions, "— None —", s && s.property_id ? String(s.property_id) : "");
    } catch { /* ignore */ }
    if (staffFormModal) staffFormModal.hidden = false;
  };

  document.querySelectorAll("[data-open-create-staff]").forEach((b) => b.addEventListener("click", () => openStaffForm(null)));
  document.querySelector("[data-staff-form-close]")?.addEventListener("click", () => { if (staffFormModal) staffFormModal.hidden = true; });

  staffListEl?.addEventListener("click", async (e) => {
    const editId = e.target.closest("[data-staff-edit]")?.dataset.staffEdit;
    const delId = e.target.closest("[data-staff-delete]")?.dataset.staffDelete;
    if (editId) { const s = staffCache.find((x) => String(x.id) === String(editId)); if (s) openStaffForm(s); return; }
    if (delId) {
      const s = staffCache.find((x) => String(x.id) === String(delId));
      const ok = await showConfirmModal({ title: "Remove staff", message: `Remove "${s?.name || "this staff member"}"?`, confirmLabel: "Remove", danger: true });
      if (!ok) return;
      try {
        const b = new FormData(); b.set("action", "staff_delete"); b.set("staff_id", delId);
        await api({ body: b });
        loadAll();
      } catch (err) { await showAppModal("Real Estate", err.message); }
    }
  });

  staffForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (staffFormError) staffFormError.hidden = true;
    const name = staffForm.elements.name.value.trim();
    if (!name) { if (staffFormError) { staffFormError.textContent = "Staff name is required."; staffFormError.hidden = false; } return; }
    if (staffFormSubmit) staffFormSubmit.disabled = true;
    try {
      const id = staffFormId.value;
      const b = new FormData();
      b.set("action", id ? "staff_update" : "staff_create");
      if (id) b.set("staff_id", id);
      b.set("name", name);
      b.set("phone", staffForm.elements.phone.value.trim());
      b.set("role", staffForm.elements.role.value);
      b.set("property_id", staffPropertySel?.value || "0");
      b.set("notes", staffForm.elements.notes.value.trim());
      await api({ body: b });
      if (staffFormModal) staffFormModal.hidden = true;
      loadAll();
    } catch (err) { if (staffFormError) { staffFormError.textContent = err.message; staffFormError.hidden = false; } }
    finally { if (staffFormSubmit) staffFormSubmit.disabled = false; }
  });

  document.querySelector("[data-td-remind]")?.addEventListener("click", () => {
    if (currentTenancyDetail) openRentReminder(currentTenancyDetail.id);
  });

  // ======================= RENT REMINDERS (SMS & EMAIL) =======================
  const rentReminderModal = document.querySelector("[data-rent-reminder-modal]");
  const rentReminderForm = document.querySelector("[data-rent-reminder-form]");
  const reminderUnitSubtitle = document.querySelector("[data-reminder-unit-subtitle]");
  const reminderSmsBalance = document.querySelector("[data-reminder-sms-balance]");
  const reminderSmsBadge = document.querySelector("[data-reminder-sms-badge]");
  const reminderTenancyIdInput = document.querySelector("[data-reminder-tenancy-id]");
  const reminderCheckSms = document.querySelector("[data-reminder-check-sms]");
  const reminderCheckEmail = document.querySelector("[data-reminder-check-email]");
  const reminderToTenant = document.querySelector("[data-reminder-to-tenant]");
  const reminderToLandlord = document.querySelector("[data-reminder-to-landlord]");
  const reminderTenantName = document.querySelector("[data-reminder-tenant-name]");
  const reminderTenantPhone = document.querySelector("[data-reminder-tenant-phone]");
  const reminderTenantEmail = document.querySelector("[data-reminder-tenant-email]");
  const reminderLandlordPhone = document.querySelector("[data-reminder-landlord-phone]");
  const reminderLandlordEmail = document.querySelector("[data-reminder-landlord-email]");
  const reminderSmsWrap = document.querySelector("[data-reminder-sms-wrap]");
  const reminderSmsMessage = document.querySelector("[data-reminder-sms-message]");
  const reminderSmsCharcount = document.querySelector("[data-reminder-sms-charcount]");
  const reminderEmailWrap = document.querySelector("[data-reminder-email-wrap]");
  const reminderEmailSubject = document.querySelector("[data-reminder-email-subject]");
  const reminderFormError = document.querySelector("[data-reminder-form-error]");
  const reminderSubmitBtn = document.querySelector("[data-reminder-submit]");

  const updateSmsCharCount = () => {
    if (!reminderSmsMessage || !reminderSmsCharcount) return;
    const len = reminderSmsMessage.value.length;
    reminderSmsCharcount.textContent = `${len} / 160 chars`;
  };

  reminderSmsMessage?.addEventListener("input", updateSmsCharCount);

  reminderCheckSms?.addEventListener("change", () => {
    if (reminderSmsWrap) reminderSmsWrap.hidden = !reminderCheckSms.checked;
  });
  reminderCheckEmail?.addEventListener("change", () => {
    if (reminderEmailWrap) reminderEmailWrap.hidden = !reminderCheckEmail.checked;
  });

  const openRentReminder = (tenancyId) => {
    const t = (rentOverviewCache || []).find((x) => String(x.tenancy_id) === String(tenancyId))
      || (currentTenancyDetail && String(currentTenancyDetail.id) === String(tenancyId) ? currentTenancyDetail : null);
    if (!t) return;

    if (reminderFormError) reminderFormError.hidden = true;
    if (reminderTenancyIdInput) reminderTenancyIdInput.value = String(t.tenancy_id || t.id);

    const math = t._math || computeRentMath(t);

    if (reminderUnitSubtitle) {
      reminderUnitSubtitle.textContent = `${t.property_name || ""} • ${t.unit_name || ""}`;
    }

    if (reminderSmsBalance) reminderSmsBalance.textContent = `${currentSmsBalance} SMS`;
    if (reminderSmsBadge) {
      if (currentSmsBalance <= 0) {
        reminderSmsBadge.textContent = "0 Available";
        reminderSmsBadge.className = "badge-stock out-of-stock";
      } else if (currentSmsBalance <= 5) {
        reminderSmsBadge.textContent = "Low";
        reminderSmsBadge.className = "badge-stock low-stock";
      } else {
        reminderSmsBadge.textContent = "Active";
        reminderSmsBadge.className = "badge-stock in-stock";
      }
    }

    if (reminderTenantName) reminderTenantName.textContent = t.tenant_name || "Tenant";
    if (reminderTenantPhone) reminderTenantPhone.value = t.tenant_phone || "";
    if (reminderTenantEmail) reminderTenantEmail.value = t.tenant_email || "";

    if (reminderLandlordPhone) reminderLandlordPhone.value = currentLandlordContact.phone || "";
    if (reminderLandlordEmail) reminderLandlordEmail.value = currentLandlordContact.email || "";

    if (reminderCheckSms) reminderCheckSms.checked = currentSmsBalance > 0;
    if (reminderCheckEmail) reminderCheckEmail.checked = true;
    if (reminderToTenant) reminderToTenant.checked = true;
    if (reminderToLandlord) reminderToLandlord.checked = false;

    if (reminderSmsWrap) reminderSmsWrap.hidden = !reminderCheckSms?.checked;
    if (reminderEmailWrap) reminderEmailWrap.hidden = false;

    const formattedRate = `${fmt(math.nextRate)}${chargeLabel(t.charge_type)}`;
    const msg = math.balance > 0
      ? `Dear ${t.tenant_name}, rent reminder for ${t.property_name} (${t.unit_name}). You owe ${fmt(math.balance)}, due since ${math.expectedDateFormatted}. Please make payment. Thank you!`
      : `Dear ${t.tenant_name}, rent reminder for ${t.property_name} (${t.unit_name}). Rent ${formattedRate} is expected by ${math.expectedDateFormatted}. Please make payment on time. Thank you!`;
    if (reminderSmsMessage) {
      reminderSmsMessage.value = msg;
      updateSmsCharCount();
    }
    if (reminderEmailSubject) {
      reminderEmailSubject.value = `Rent Reminder: ${t.property_name} (${t.unit_name})`;
    }

    if (rentReminderModal) rentReminderModal.hidden = false;
  };

  document.querySelector("[data-reminder-close]")?.addEventListener("click", () => {
    if (rentReminderModal) rentReminderModal.hidden = true;
  });
  document.querySelector("[data-reminder-cancel]")?.addEventListener("click", () => {
    if (rentReminderModal) rentReminderModal.hidden = true;
  });

  rentReminderForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (reminderFormError) reminderFormError.hidden = true;

    const sendSms = reminderCheckSms?.checked;
    const sendEmail = reminderCheckEmail?.checked;
    if (!sendSms && !sendEmail) {
      if (reminderFormError) {
        reminderFormError.textContent = "Please select at least one delivery channel (SMS or Email).";
        reminderFormError.hidden = false;
      }
      return;
    }

    const toTenant = reminderToTenant?.checked;
    const toLandlord = reminderToLandlord?.checked;
    if (!toTenant && !toLandlord) {
      if (reminderFormError) {
        reminderFormError.textContent = "Please select at least one recipient (Tenant or Landlord).";
        reminderFormError.hidden = false;
      }
      return;
    }

    if (sendSms && currentSmsBalance <= 0) {
      if (reminderFormError) {
        reminderFormError.textContent = "SMS cannot be sent because your SMS balance is 0. Please uncheck SMS to send email only, or top up SMS in Billing.";
        reminderFormError.hidden = false;
      }
      return;
    }

    try {
      if (reminderSubmitBtn) reminderSubmitBtn.disabled = true;
      const b = new FormData(rentReminderForm);
      b.set("action", "send_rent_reminder");
      b.set("send_sms", sendSms ? "1" : "0");
      b.set("send_email", sendEmail ? "1" : "0");
      b.set("to_tenant", toTenant ? "1" : "0");
      b.set("to_landlord", toLandlord ? "1" : "0");

      const res = await api({ body: b });
      if (typeof res.sms_balance !== "undefined") {
        currentSmsBalance = Number(res.sms_balance) || 0;
      }
      if (rentReminderModal) rentReminderModal.hidden = true;
      await showAppModal("Rent Reminder", res.message || "Reminder sent successfully!");
    } catch (err) {
      if (reminderFormError) {
        reminderFormError.textContent = err.message;
        reminderFormError.hidden = false;
      }
    } finally {
      if (reminderSubmitBtn) reminderSubmitBtn.disabled = false;
    }
  });

  // ---- Init ----
  loadAll();
};

/* One row per kind of business: how much it sold, in how many transactions, and its share of the total. */
const renderBusinessTypes = (box, types, money) => {
  if (!box) return;
  const sw = getSavedLanguage() === "sw";
  const total = types.reduce((sum, type) => sum + type.total, 0);
  box.replaceChildren(...types.map((type) => {
    const row = document.createElement("div");
    row.className = "report-list-row";
    row.style.cursor = "default";
    const info = document.createElement("div");
    info.className = "report-list-info";
    const title = document.createElement("div");
    title.className = "report-list-title";
    title.textContent = type.label;
    const meta = document.createElement("div");
    meta.className = "report-list-meta";
    const count = type.count.toLocaleString();
    const share = total > 0 ? ` · ${Math.round((type.total / total) * 100)}%` : "";
    meta.textContent = (sw ? `Miamala ${count}` : `${count} transaction${type.count === 1 ? "" : "s"}`) + share;
    info.append(title, meta);
    const amount = document.createElement("strong");
    amount.className = "report-list-amount amount-fit";
    amount.style.setProperty("--amount-fit-base", "0.9rem");
    amount.textContent = money(type.total);
    row.append(info, amount);
    return row;
  }));
};

const setupReportsPage = () => {
  const page = document.querySelector("[data-reports-page]");
  if (!page) return;

  const fmt = (amount) => `TZS ${Number(amount || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  const setText = (selector, value) => {
    const el = document.querySelector(selector);
    if (el) el.textContent = value;
  };
  const dateKey = (value) => String(value || "").slice(0, 10);
  const today = new Date();
  const monthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;

  const load = async () => {
    const error = document.querySelector("[data-reports-error]");
    if (error) error.hidden = true;
    try {
      const [salesRes, otherRes, itemsRes, expensesRes] = await Promise.allSettled([
        fetch(`${getBasePath()}api/sales.php`),
        fetch(`${getBasePath()}api/dashboard.php`),
        fetch(`${getBasePath()}api/items.php`),
        fetch(`${getBasePath()}api/accounts.php?action=expenses`),
      ]);

      let salesMonth = 0;
      let txCount = 0;
      let owed = 0;
      let debtCount = 0;
      const sw = getSavedLanguage() === "sw";
      const types = [];
      let shop = null;
      if (salesRes.status === "fulfilled" && salesRes.value.ok) {
        const data = await salesRes.value.json();
        salesMonth += (Number(data.stats?.sales_month) || 0) + (Number(data.stats?.pos_month) || 0);
        txCount += Number(data.stats?.txn_month) || 0;
        owed += Number(data.stats?.amount_due) || 0;
        debtCount += (Number(data.stats?.pay_later_count) || 0) + (Number(data.stats?.invoice_due_count) || 0);
        const invoiceCount = (data.invoices || []).filter((inv) => !["cancelled", "draft"].includes(inv.status) && dateKey(inv.issue_date).slice(0, 7) === monthKey).length;
        types.push(
          { label: sw ? "Mauzo ya dukani" : "Counter sales", total: Number(data.stats?.pos_month) || 0, count: Math.max(0, (Number(data.stats?.txn_month) || 0) - invoiceCount) },
          { label: sw ? "Ankara" : "Invoices", total: Number(data.stats?.sales_month) || 0, count: invoiceCount },
        );
        shop = { sold: salesMonth, due: owed };
      }

      // Laundry orders and rent.
      let bought = null;
      if (otherRes.status === "fulfilled" && otherRes.value.ok) {
        const data = await otherRes.value.json();
        bought = data.bought ?? null;
        salesMonth += Number(data.month?.total) || 0;
        txCount += Number(data.month?.count) || 0;
        owed += (Number(data.due?.total) || 0) + (Number(data.rent_due) || 0);
        debtCount += (Number(data.due?.count) || 0) + (Number(data.rent_due_count) || 0);
        // Only the kinds of business this person may see are listed.
        for (const [key, label] of [["laundry", sw ? "Dobi" : "Laundry"], ["rent", sw ? "Kodi" : "Rent"]]) {
          const type = data.types?.[key];
          const card = document.querySelector(`[data-report-hub-type="${key}"]`);
          if (card) card.hidden = !type;
          if (!type) continue;
          types.push({ label, total: Number(type.total) || 0, count: Number(type.count) || 0 });
          const figure = card?.querySelector("b");
          if (figure) figure.textContent = `${fmt(type.total)} · ${fmt(type.due)} ${sw ? "zinadaiwa" : "owed"}`;
        }
        // Stock, purchasing and shifts belong to Buying & Selling.
        document.querySelectorAll("[data-report-trade]").forEach((card) => { card.hidden = data.trade === false; });
      }
      renderBusinessTypes(document.querySelector("[data-report-hub-types]"), types, fmt);
      const shopCard = document.querySelector('[data-report-hub-type="trade"]');
      if (shopCard) {
        shopCard.hidden = !shop;
        if (shop) shopCard.querySelector("b").textContent = [
          `${sw ? "Mauzo" : "Sold"} ${fmt(shop.sold)}`,
          ...(bought === null ? [] : [`${sw ? "Manunuzi" : "Bought"} ${fmt(bought)}`]),
          `${fmt(shop.due)} ${sw ? "zinadaiwa" : "owed"}`,
        ].join(" · ");
      }

      let lowStock = 0;
      let itemCount = 0;
      if (itemsRes.status === "fulfilled" && itemsRes.value.ok) {
        const data = await itemsRes.value.json();
        lowStock = Number(data.stats?.low_stock || 0) || 0;
        itemCount = Array.isArray(data.items) ? data.items.length : Number(data.stats?.total_items || 0) || 0;
      }

      let expensesMonth = 0;
      let expenseCount = 0;
      if (expensesRes.status === "fulfilled" && expensesRes.value.ok) {
        const data = await expensesRes.value.json();
        const expenses = Array.isArray(data.expenses) ? data.expenses : [];
        const monthExpenses = expenses.filter((expense) => dateKey(expense.created_at).slice(0, 7) === monthKey);
        expenseCount = monthExpenses.length;
        expensesMonth = monthExpenses.reduce((sum, expense) => sum + (Number(expense.amount || 0) || 0), 0);
      }

      setText("[data-report-hub-sales]", fmt(salesMonth));
      setText("[data-report-hub-expenses]", fmt(expensesMonth));
      setText("[data-report-hub-credit]", fmt(owed));
      setText("[data-report-hub-low-stock]", String(lowStock));
      setText("[data-report-hub-sales-count]", sw ? `Miamala ${txCount.toLocaleString()}` : `${txCount.toLocaleString()} transaction${txCount === 1 ? "" : "s"}`);
      setText("[data-report-hub-profit]", fmt(salesMonth - expensesMonth));
      setText("[data-report-hub-expense-count]", sw ? `Matumizi ${expenseCount.toLocaleString()}` : `${expenseCount.toLocaleString()} ${expenseCount === 1 ? "entry" : "entries"}`);
      setText("[data-report-hub-items]", sw ? `Bidhaa ${itemCount.toLocaleString()}` : `${itemCount.toLocaleString()} item${itemCount === 1 ? "" : "s"}`);
      setText("[data-report-hub-debts]", sw ? `Madeni ${debtCount.toLocaleString()}` : `${debtCount.toLocaleString()} debt${debtCount === 1 ? "" : "s"}`);
      fitAmounts(page);
    } catch (err) {
      if (error) {
        error.textContent = translateAutoText(err.message || "Unable to load reports.", getSavedLanguage());
        error.hidden = false;
      }
    }
  };

  load();
};

const setupSupportModal = () => {
  const modal = document.querySelector("[data-support-modal]");
  if (!modal) return;
  const openButtons = document.querySelectorAll("[data-open-support]");
  const closeButtons = document.querySelectorAll("[data-support-modal-close]");

  openButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      modal.hidden = false;
    });
  });

  closeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      modal.hidden = true;
    });
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.hidden = true;
  });
};

const setupBusinessModules = async () => {
  const main = document.querySelector(".dashboard-main");
  const settings = document.querySelector("[data-module-settings]");
  if (!main && !settings) return;

  const bar = document.createElement("nav");
  bar.setAttribute("aria-label", "Business modules");
  bar.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px";
  (settings || main).prepend(bar);
  const dialog = document.createElement("dialog");
  dialog.style.cssText = "margin:auto;border:0;border-radius:18px;padding:20px;width:min(92vw,440px);max-height:82dvh;color:var(--color-navy);box-shadow:0 10px 60px #12274e40";
  document.body.append(dialog);
  const element = (tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  };
  const error = element("p", "");
  error.setAttribute("role", "alert");
  error.style.color = "#ae283d";
  const showError = err => {
    error.textContent = err.message;
    (dialog.open ? dialog : bar).append(error);
  };
  const button = (title, action, primary = false) => {
    const btn = element("button", title);
    btn.type = "button";
    btn.className = primary ? "btn btn-primary btn-sm" : "btn btn-sm";
    btn.style.cssText = "width:auto;border:1px solid #cad8e6;border-radius:12px;padding:9px 12px;font:inherit;font-size:13px;font-weight:600;cursor:pointer";
    if (!primary) {
      btn.style.background = "#eff5fb";
      btn.style.color = "var(--color-navy)";
    }
    btn.onclick = async () => {
      btn.disabled = true;
      error.remove();
      try { await action(); } catch (err) { showError(err); }
      finally { btn.disabled = false; }
    };
    return btn;
  };
  let state;
  const request = async (action, body) => {
    if (body) {
      body.set("action", action);
      body.set("business", state.bid);
      body.set("token", state.token);
    }
    const url = getBasePath() + "api/modules.php?action=" + action;
    const res = await fetch(url, {method: body ? "POST" : "GET", body, cache: "no-store"});
    const data = await res.json();
    if (!res.ok || data.ok === false) throw new Error(data.message || "Modules unavailable");
    return data;
  };
  const open = title => {
    const close = button("Close", () => dialog.close());
    close.style.float = "right";
    dialog.replaceChildren(close, element("small", state.name), element("h3", title));
    if (!dialog.open) dialog.showModal();
  };
  const addSuggestion = () => {
    const sw = getSavedLanguage() === "sw";
    const label = element("label", "");
    label.className = "checkbox-label";
    label.style.cssText = "display:flex;border-top:1px solid #e3eaf1;margin-top:16px;padding:14px 0";
    const other = document.createElement("input");
    other.type = "checkbox";
    label.append(other, sw ? "Nyingine" : "Other");
    const fields = document.createElement("div");
    fields.hidden = true;
    const prompt = element("label", sw ? "Unahitaji moduli gani?" : "What module do you need?");
    const input = document.createElement("input");
    Object.assign(input, { type: "text", maxLength: 160, required: true });
    input.style.margin = "6px 0 12px";
    input.oninput = () => error.remove();
    prompt.append(input);
    const status = element("p", "");
    status.setAttribute("role", "status");
    status.hidden = true;
    other.onchange = () => {
      fields.hidden = !other.checked;
      status.hidden = true;
      error.remove();
      if (other.checked) input.focus();
    };
    const send = button(sw ? "Tuma ombi" : "Send request", async () => {
      const name = input.value.trim();
      if (!name) {
        input.focus();
        throw new Error(sw ? "Andika jina la moduli." : "Enter the module you need.");
      }
      const body = new FormData();
      body.set("module_other", name);
      input.disabled = other.disabled = true;
      try {
        await request("suggest", body);
        input.value = "";
        other.checked = false;
        fields.hidden = true;
        status.textContent = sw ? "Ombi limetumwa kwa msimamizi." : "Request sent to the admin.";
        status.hidden = false;
      } finally {
        input.disabled = other.disabled = false;
      }
    }, true);
    fields.append(prompt, send);
    dialog.append(label, fields, status);
  };
  const configure = () => {
    open(getSavedLanguage() === "sw" ? "Moduli za biashara" : "Business modules");
    if (!state.owner) return addSuggestion();
    const form = document.createElement("form");
    for (const [key, mod] of Object.entries(state.catalog)) {
      const row = document.createElement("label");
      row.style.cssText = "display:flex;align-items:center;gap:10px;padding:15px 0;border-bottom:1px solid #e3eaf1";
      const box = document.createElement("input");
      Object.assign(box, {type:"checkbox", name:"enabled[]", value:key, checked:state.enabled.includes(key)});
      const title = element("span", mod.label);
      if (state.access?.[key]) {
        box.disabled = true;
        const note = element("small", box.checked ? "Enabled by admin" : "Disabled by admin");
        note.style.display = "block";
        title.append(note);
        if (box.checked) {
          const hidden = document.createElement("input");
          Object.assign(hidden, {type:"hidden", name:"enabled[]", value:key});
          form.append(hidden);
        }
      }
      const price = element("strong", "TZS " + Number(mod.monthly_price).toLocaleString("en-US"));
      price.style.cssText = "margin-left:auto;white-space:nowrap";
      row.append(box, title, price);
      form.append(row);
    }
    const subtotal = element("strong", "");
    const update = () => {
      const amount = new FormData(form).getAll("enabled[]").reduce((sum, key) => sum + Math.round(Number(state.catalog[key].monthly_price) * 100), 0);
      subtotal.textContent = "Modules per month: TZS " + (amount / 100).toLocaleString("en-US");
    };
    form.addEventListener("change", update);
    update();
    dialog.append(form, subtotal, element("p", "Prices apply to this business in addition to the plan. Changes affect the next invoice. Disabling a module keeps its data."));
    if (form.querySelector("input[type=checkbox]:enabled")) {
      dialog.append(button("Save modules", async () => {
        const body = new FormData(form);
        body.set("access", JSON.stringify(state.access || []));
        await request("save", body);
        location.reload();
      }, true));
    }
    addSuggestion();
  };
  let loading;
  const loadState = async () => {
    loading ||= request("list");
    try { state = await loading; } catch (err) { loading = null; throw err; }
  };
  const row = settings?.closest("details");
  if (row) {
    // Shown at once to those known to be admins. The server's answer below decides.
    if (["superAdmin", "admin"].includes(readStoredJson("zipoo.user", null)?.role)) row.hidden = false;
    // On a phone one tap opens the modules, without waiting for them to load. Their shortcuts are on the dashboard.
    row.querySelector("summary").addEventListener("click", async (event) => {
      if (!window.matchMedia("(max-width: 768px)").matches) return;
      event.preventDefault();
      error.remove();
      if (state) return configure();
      const sw = getSavedLanguage() === "sw";
      const close = button("Close", () => dialog.close());
      close.style.float = "right";
      const wait = element("p", sw ? "Inapakia..." : "Loading...");
      dialog.replaceChildren(close, element("h3", sw ? "Moduli za biashara" : "Business modules"), wait);
      if (!dialog.open) dialog.showModal();
      try {
        await loadState();
        if (!dialog.open) return;
        if (state.admin) configure();
        else dialog.close();
      } catch (err) {
        wait.remove();
        if (dialog.open) showError(err);
      }
    });
  }
  try {
    await loadState();
    updateAccess(state);
    if (main && state.graceUntil) {
      const reminder = element("p", "Payment overdue. Renew by " + ZipooDates.day(state.graceUntil) + " to keep access. ");
      reminder.style.cssText = "width:100%;background:#fff4d6;color:#75420b;border-radius:12px;padding:12px;font-size:14px;margin:0";
      if (state.owner) {
        const link = element("a", "Review invoice");
        link.href = getBasePath() + "billing";
        reminder.append(link);
      }
      bar.append(reminder);
    }
    // Sales and debts are for every kind of business: without Buying & Selling the cards open the module that earns.
    if (main && !state.enabled.includes("trade")) {
      const home = state.enabled.includes("laundry") && state.canLaundry ? "laundry#orders" : "realestate";
      main.querySelectorAll("[data-dashboard-money-card]:not([data-dashboard-history])").forEach(card => card.setAttribute("href", getBasePath() + home));
    }
    for (const [key, mod] of Object.entries(state.catalog)) {
      // Laundry also needs the staff permission.
      const available = state.enabled.includes(key) && (key !== "laundry" || state.canLaundry);
      document.querySelectorAll("a[href]").forEach(link => {
        if (!mod.routes.includes(link.pathname.split("/").pop()) || link.hasAttribute("data-dashboard-history")) return;
        if (!available) link.style.setProperty("display", "none", "important");
        else if (key === "laundry") link.style.removeProperty("display");
      });
      const allowed = { trade: "sales.view sales.create", property: "real_estate.view" }[key];
      if (available && settings && (!allowed || roleCan(allowed))) {
        bar.append(button(mod.label, () => location.assign(getBasePath() + mod.routes[0])));
      }
    }
    if (settings) {
      row.hidden = !state.admin;
      const sw = getSavedLanguage() === "sw";
      const title = state.owner ? (sw ? "Dhibiti moduli" : "Manage modules") : (sw ? "Omba moduli" : "Request a module");
      bar.append(button(title, configure, true));
    }
    if (!main) {
      if (!state.enabled.length) bar.append(element("p", "No modules are enabled for this business."));
      return;
    }
    if (!bar.childElementCount) bar.style.margin = "0";
    if (!state.enabled.length) bar.append(element("p", "No modules are enabled for this business."));
  } catch (err) { showError(err); }
};

const setupDashboardPage = () => {
  const page = document.querySelector("[data-dashboard-page]");
  if (!page) return;

  const isSw = () => getSavedLanguage() === "sw";
  const plural = (count, singular, pluralText = `${singular}s`) => Number(count) === 1 ? singular : pluralText;
  const dashboardText = {
    customersDue: (count) => isSw() ? `Wateja ${count} wanadaiwa` : `${count} customers due`,
    salesRecordedToday: (count) => isSw()
      ? `Mauzo ${count} yamerekodiwa leo`
      : `${count} ${plural(count, "sale")} recorded today`,
    expensesCount: (today, month) => isSw()
      ? `${today} leo • ${month} mwezi huu`
      : `${today} today • ${month} this month`,
    noRecentSales: () => isSw() ? "Hakuna mauzo ya leo bado." : "No recent sales today.",
    loadingSaleItems: () => isSw() ? "Inapakia bidhaa za mauzo..." : "Loading sale items...",
    couldNotLoadSale: () => isSw() ? "Imeshindikana kupakia mauzo." : "Could not load sale.",
    noItemsForSale: () => isSw() ? "Hakuna bidhaa kwenye mauzo haya." : "No items found for this sale.",
    posSale: () => isSw() ? "Mauzo ya POS" : "POS Sale",
    unpaid: (count) => isSw() ? `Madeni ${count}` : `${count} unpaid`,
    laundry: () => isSw() ? "Dobi" : "Laundry",
    rent: () => isSw() ? "Kodi" : "Rent",
    walkInCustomer: () => isSw() ? "Mteja wa papo hapo" : "Walk-in Customer",
    sold: () => isSw() ? "zimeuzwa" : "sold",
  };

  const fmt = (amount, cur = "TZS") => {
    const val = Number(amount) || 0;
    return `${cur} ${val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };
  const escText = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[char]));
  const setText = (selector, value) => {
    const el = document.querySelector(selector);
    if (el) el.textContent = value;
  };
  const methodLabel = (method) => {
    const key = String(method || "").toLowerCase();
    if (key === "mobile" || key === "mobile_money") return "Lipa kwa simu";
    if (key === "bank" || key === "card") return isSw() ? "Benki/Kadi" : "Bank/Card";
    if (key === "pay_later" || key === "paylater") return isSw() ? "Lipa baadaye" : "Pay Later";
    if (key === "credit") return isSw() ? "Mkopo" : "Credit";
    return isSw() ? "Taslimu" : "Cash";
  };
  const shortTime = (value) => {
    if (!value) return "";
    const d = new Date(String(value).replace(" ", "T"));
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  };
  const isoDate = (date = new Date()) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };
  const todayKey = isoDate();
  const monthKey = todayKey.slice(0, 7);
  const dateKey = (value) => String(value || "").slice(0, 10);
  let streamRange = "today";

  const streamRangeDates = () => {
    const today = new Date();
    const start = new Date(today);
    if (streamRange === "yesterday") {
      start.setDate(start.getDate() - 1);
      return { from: isoDate(start), to: isoDate(start) };
    }
    if (streamRange === "week") {
      start.setDate(start.getDate() - 6);
      return { from: isoDate(start), to: isoDate(today) };
    }
    if (streamRange === "month") {
      start.setDate(1);
      return { from: isoDate(start), to: isoDate(today) };
    }
    return { from: todayKey, to: todayKey };
  };

  // One icon per kind of row, drawn as 24px outlines.
  const rowIcons = {
    sale: '<path d="M6 8h12l1 12H5L6 8zM9 8a3 3 0 0 1 6 0"/>',
    laundry: '<path d="M8 4 3 7.5 5 11l2-1v10h10V10l2 1 2-3.5L16 4c-.7 1.600-2.200 2.400-4 2.400S8.700 5.600 8 4z"/>',
    rent: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4v-9z"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    done: '<circle cx="12" cy="12" r="8.500"/><path d="M8.500 12.200l2.400 2.300 4.600-5"/>',
    stock: '<path d="m3 7.500 9-4 9 4-9 4-9-4zM3 7.500v9l9 4 9-4v-9M12 11.500v9"/>',
    invoice: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6"/>',
    message: '<path d="M4 5h16v11H9l-5 4V5zM8 9h8M8 12h5"/>',
  };
  const rowIcon = (name, tone) => `<span class="dashboard-row-icon ${tone}"><svg viewBox="0 0 24 24" aria-hidden="true">${rowIcons[name]}</svg></span>`;
  const rowArrow = '<svg class="dashboard-row-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  // The time for today's rows, the date for older ones.
  const rowWhen = (value) => dateKey(value) === todayKey ? shortTime(value) : ZipooDates.day(value);

  const renderSales = (sales = []) => {
    const viewAll = document.querySelector("[data-dashboard-view-all]");
    if (viewAll) viewAll.textContent = isSw() ? "Ona yote" : "View all";
    const list = document.querySelector("[data-dashboard-sales-list]");
    if (!list) return;
    const recent = sales.slice(0, 20);
    if (!recent.length) {
      list.innerHTML = `<p class="dashboard-empty">${dashboardText.noRecentSales()}</p>`;
      return;
    }
    list.innerHTML = recent.map((sale) => {
      // Laundry orders and rent payments open their own screens.
      if (sale.url) {
        const when = rowWhen(sale.created_at);
        return `
      <a class="dashboard-list-row" href="${getBasePath()}${sale.url}">
        ${sale.source === "rent" ? rowIcon("rent", "violet") : rowIcon("laundry", "teal")}
        <div>
          <strong>${escText(sale.title)}</strong>
          <span>${[sale.source === "rent" ? dashboardText.rent() : dashboardText.laundry(), when].filter(Boolean).join(" &bull; ")}</span>
        </div>
        <b>${fmt(sale.total_amount)}</b>
        ${rowArrow}
      </a>`;
      }
      // Real item name representation (e.g. "Fanta", "Azam Energy Drink 330ml"):
      let itemTitle = sale.items_summary || sale.primary_item_name;
      if (!itemTitle && sale.primary_item_name) {
        const qty = Number(sale.primary_item_qty || 1);
        const qtyPrefix = qty > 1 ? `${qty.toLocaleString()}x ` : "";
        itemTitle = `${qtyPrefix}${sale.primary_item_name}`;
      }
      if (!itemTitle && sale.item_name) {
        itemTitle = sale.item_name;
      }
      if (!itemTitle && sale.notes && !sale.notes.toLowerCase().startsWith("pos sale")) {
        itemTitle = sale.notes;
      }
      if (!itemTitle) {
        itemTitle = sale.receipt_number || sale.invoice_number || dashboardText.posSale();
      }

      const method = methodLabel(sale.payment_method);
      const time = rowWhen(sale.created_at || sale.issue_date);
      const subInfo = [method, time].filter(Boolean).join(" &bull; ");

      return `
      <button type="button" class="dashboard-list-row" data-dashboard-sale-id="${sale.id}" title="${escText(sale.receipt_number || sale.invoice_number || '')}">
        ${rowIcon("sale", "blue")}
        <div>
          <strong>${escText(itemTitle)}</strong>
          <span>${subInfo}</span>
        </div>
        <b>${fmt(sale.total_amount)}</b>
        ${rowArrow}
      </button>
      `;
    }).join("");
  };

  const openDashboardSale = async (id) => {
    const modal = document.querySelector("[data-dashboard-sale-modal]");
    const title = document.querySelector("[data-dashboard-sale-title]");
    const meta = document.querySelector("[data-dashboard-sale-meta]");
    const itemsEl = document.querySelector("[data-dashboard-sale-items]");
    const totalEl = document.querySelector("[data-dashboard-sale-total]");
    if (!modal || !id) return;
    if (itemsEl) itemsEl.innerHTML = `<p class="dashboard-empty">${dashboardText.loadingSaleItems()}</p>`;
    modal.hidden = false;
    try {
      const res = await fetch(`${getBasePath()}api/sales.php?id=${encodeURIComponent(id)}`);
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || dashboardText.couldNotLoadSale());
      const sale = data.invoice || {};
      if (title) title.textContent = sale.invoice_number || dashboardText.posSale();
      if (meta) meta.textContent = `${sale.customer_name || dashboardText.walkInCustomer()} • ${methodLabel(sale.payment_method)} • ${sale.created_at ? ZipooDates.dateTime(sale.created_at) : ZipooDates.day(sale.issue_date)}`;
      if (totalEl) totalEl.textContent = fmt(sale.total_amount || 0);
      const items = Array.isArray(sale.items) ? sale.items : [];
      if (itemsEl) {
        itemsEl.innerHTML = items.length ? items.map((item) => `
          <div class="shift-detail-row">
            <span>${escText(item.item_name || "Item")} • ${Number(item.quantity || 0).toLocaleString()} ${dashboardText.sold()}</span>
            <strong>${fmt(item.line_total || 0)}</strong>
          </div>
        `).join("") : `<p class="dashboard-empty">${dashboardText.noItemsForSale()}</p>`;
      }
    } catch (err) {
      if (itemsEl) itemsEl.innerHTML = `<p class="dashboard-empty">${escText(err.message || dashboardText.couldNotLoadSale())}</p>`;
    }
  };

  document.querySelector("[data-dashboard-sales-list]")?.addEventListener("click", (event) => {
    const id = event.target.closest("[data-dashboard-sale-id]")?.dataset.dashboardSaleId;
    if (id) openDashboardSale(id);
  });
  document.querySelector("[data-dashboard-sale-close]")?.addEventListener("click", () => {
    const modal = document.querySelector("[data-dashboard-sale-modal]");
    if (modal) modal.hidden = true;
  });

  const alertText = {
    laundry_late: (n) => isSw() ? `Oda ${n} za dobi zimepita muda wa kuchukuliwa` : `${n} laundry ${plural(n, "order")} past pickup time`,
    laundry_today: (n) => isSw() ? `Oda ${n} za kukamilisha leo` : `${n} laundry ${plural(n, "order")} due today`,
    laundry_ready: (n) => isSw() ? `Oda ${n} ziko tayari kuchukuliwa` : `${n} laundry ${plural(n, "order")} ready for collection`,
    rent_late: (n) => isSw() ? `Wapangaji ${n} wamechelewa kulipa kodi` : `${n} ${plural(n, "tenant")} behind on rent`,
    rent_soon: (n) => isSw() ? `Kodi ${n} inaisha ndani ya siku 7` : `${n} rent ${plural(n, "payment")} due within 7 days`,
    lease_ending: (n) => isSw() ? `Mikataba ${n} inaisha ndani ya siku 30` : `${n} ${plural(n, "lease")} ending within 30 days`,
    low_stock: (n) => isSw() ? `Bidhaa ${n} zimepungua` : `${n} ${plural(n, "product")} low on stock`,
    invoice_late: (n) => isSw() ? `Ankara ${n} zimechelewa kulipwa` : `${n} overdue ${plural(n, "invoice")}`,
    sms_low: (n) => isSw() ? `Salio la SMS ni ${n}: ongeza ili wateja wapate ujumbe` : `Only ${n} SMS left: top up so customers keep getting messages`,
  };
  // Red is already late, amber needs action soon, the rest is information.
  const alertLook = {
    laundry_late: ["laundry", "red"], laundry_today: ["clock", "amber"], laundry_ready: ["done", "teal"],
    rent_late: ["rent", "red"], rent_soon: ["rent", "amber"], lease_ending: ["clock", "blue"],
    low_stock: ["stock", "amber"], invoice_late: ["invoice", "red"], sms_low: ["message", "amber"],
  };
  const renderAlerts = (alerts = []) => {
    const panel = document.querySelector("[data-dashboard-alerts]");
    if (!panel) return;
    const shown = alerts.filter((a) => alertText[a.type]);
    panel.hidden = !shown.length;
    panel.querySelector("h2").textContent = isSw() ? "Yanahitaji kushughulikiwa" : "Needs attention";
    const urgency = ["red", "amber"];
    const rank = (a) => (urgency.indexOf(alertLook[a.type][1]) + 1) || 3;
    shown.sort((a, b) => rank(a) - rank(b));
    setText("[data-dashboard-alert-count]", String(shown.length));
    panel.querySelector(".dashboard-list").innerHTML = shown.map((a) => `
      <a class="dashboard-list-row" href="${getBasePath()}${escText(a.url)}">
        ${rowIcon(...alertLook[a.type])}
        <div><strong>${escText(alertText[a.type](a.count))}</strong></div>
        <b>${a.amount ? fmt(a.amount) : ""}</b>
        ${rowArrow}
      </a>`).join("");
  };

  const loadDashboard = async () => {
    try {
      const range = streamRangeDates();
      const [invoiceRes, posRes, recentRes, fallbackRecentRes, stockRes, expensesRes, updatesRes] = await Promise.allSettled([
        fetch(`${getBasePath()}api/sales.php`),
        fetch(`${getBasePath()}api/sales.php?history=pos&from=${encodeURIComponent(range.from)}&to=${encodeURIComponent(range.to)}`),
        fetch(`${getBasePath()}api/sales.php?history=recent&from=${encodeURIComponent(range.from)}&to=${encodeURIComponent(range.to)}`),
        fetch(`${getBasePath()}api/sales.php?history=recent`),
        fetch(`${getBasePath()}api/items.php`),
        fetch(`${getBasePath()}api/accounts.php?action=expenses`),
        fetch(`${getBasePath()}api/dashboard.php`),
      ]);

      // Laundry, rent and alerts.
      let updates = { today: { total: 0, count: 0 }, due: { total: 0, count: 0 }, items: [], alerts: [] };
      if (updatesRes.status === "fulfilled" && updatesRes.value.ok) updates = await updatesRes.value.json();
      renderAlerts(updates.alerts);

      let invoiceTodayTotal = 0;
      let invoiceTodayCount = 0;
      let shopDue = 0;
      let shopDueCount = 0;
      let invoicesList = [];
      if (invoiceRes.status === "fulfilled" && invoiceRes.value.ok) {
        const data = await invoiceRes.value.json();
        const stats = data.stats || {};
        invoicesList = data.invoices || [];
        invoiceTodayTotal = Number(stats.sales_today || 0) || 0;
        invoiceTodayCount = Number(stats.txn_today || 0) || 0;
        shopDue = Number(stats.amount_due || 0);
        shopDueCount = Number(stats.pay_later_count || 0) + Number(stats.invoice_due_count || 0);
      }

      // The same debts as the Debts list: counter sales, invoices, laundry orders and rent.
      setText("[data-dashboard-amount-due]", fmt(shopDue + updates.due.total + (Number(updates.rent_due) || 0)));
      setText("[data-dashboard-overdue]", dashboardText.unpaid(shopDueCount + updates.due.count + (Number(updates.rent_due_count) || 0)));

      let posTodayTotal = 0;
      let posTodayCount = 0;
      let posSalesList = [];
      if (posRes.status === "fulfilled" && posRes.value.ok) {
        const data = await posRes.value.json();
        posSalesList = (data.sales || []).filter((sale) => String(sale.status || "").toLowerCase() !== "cancelled");
        posTodayTotal = posSalesList.reduce((sum, sale) => sum + (Number(sale.total_amount || 0) || 0), 0);
        posTodayCount = posSalesList.length;
      }

      // Recent sales stream with real product names (e.g. Fanta, Azam Energy Drink):
      let streamSales = [];
      if (recentRes.status === "fulfilled" && recentRes.value.ok) {
        const data = await recentRes.value.json();
        streamSales = (data.sales || []).filter((sale) => String(sale.status || "").toLowerCase() !== "cancelled");
      }
      if (!streamSales.length && fallbackRecentRes.status === "fulfilled" && fallbackRecentRes.value.ok) {
        const data = await fallbackRecentRes.value.json();
        streamSales = (data.sales || []).filter((sale) => String(sale.status || "").toLowerCase() !== "cancelled");
      }
      if (!streamSales.length && posSalesList.length) {
        streamSales = posSalesList;
      }
      if (!streamSales.length && invoicesList.length) {
        streamSales = invoicesList.filter((inv) => !["cancelled", "draft"].includes(String(inv.status || "").toLowerCase()));
      }
      const when = (sale) => String(sale.created_at || sale.issue_date || "");
      renderSales([...streamSales, ...updates.items].sort((a, b) => when(b).localeCompare(when(a))));

      // If POS sales query with range returned 0 but streamSales contains POS sales made today:
      if (posTodayTotal === 0 && streamSales.length) {
        const todayPos = streamSales.filter((s) => {
          const sDate = String(s.created_at || s.issue_date || "").slice(0, 10);
          return sDate === todayKey && String(s.status || "").toLowerCase() !== "cancelled" && (s.sale_type === "pos" || !s.sale_type);
        });
        if (todayPos.length) {
          posTodayTotal = todayPos.reduce((sum, s) => sum + (Number(s.total_amount || 0) || 0), 0);
          posTodayCount = todayPos.length;
        }
      }

      const totalSalesToday = invoiceTodayTotal + posTodayTotal + updates.today.total;
      const totalSalesCount = invoiceTodayCount + posTodayCount + updates.today.count;
      setText("[data-dashboard-sales-today]", fmt(totalSalesToday));
      setText("[data-dashboard-sales-count]", dashboardText.salesRecordedToday(totalSalesCount));

      if (stockRes.status === "fulfilled" && stockRes.value.ok) {
        const data = await stockRes.value.json();
        setText("[data-dashboard-low-stock]", String(data.stats?.low_stock || 0));
      }

      if (expensesRes.status === "fulfilled" && expensesRes.value.ok) {
        const data = await expensesRes.value.json();
        const expenses = Array.isArray(data.expenses) ? data.expenses : [];
        const monthExpenses = expenses.filter((expense) => dateKey(expense.created_at).slice(0, 7) === monthKey);
        const monthTotal = monthExpenses.reduce((sum, expense) => sum + (Number(expense.amount || 0) || 0), 0);
        const todayExpenses = expenses.filter((expense) => dateKey(expense.created_at) === todayKey);
        setText("[data-dashboard-expenses]", fmt(monthTotal));
        setText("[data-dashboard-expenses-count]", dashboardText.expensesCount(todayExpenses.length, monthExpenses.length));
      }

      fitAmounts(document);
    } catch {
      /* Keep the static empty states when offline or unauthenticated. */
    }
  };

  loadDashboard();
};

/* Hide what the person's role does not allow. The server makes the real check
   (see require_any_permission); this only keeps buttons that would be refused off the screen.
   Each row: selector, then the permissions of which any one is enough. "owner" means the owner only.
   Style rules are used so that buttons drawn later are covered too. */
const ACCESS_RULES = [
  // Links between screens
  ['a[href$="/sales"], a[href*="/sales?workspace=reports"], a[href*="/sales?workspace=pos"]', "sales.view sales.create"],
  ['a[href*="/sales?workspace=history"]', "sales.view sales.create laundry.manage real_estate.view"],
  ['a[href*="/sales?workspace=debts"], [data-open-debts-workspace]', "sales.debts.view"],
  ['a[href*="/sales?workspace=shift"]', "sales.shifts.view sales.shifts.manage sales.create"],
  ['a[href*="/sales?workspace=reports"], [data-open-reports-workspace]', "sales.reports.view"],
  ['a[href$="/stock"], a[href*="/stock?workspace=items"], [data-open-items-workspace]', "products.view stock.view purchasing.view sales.create"],
  ['a[href*="/stock?workspace=purchasing"], [data-open-purchasing-workspace]', "purchasing.view"],
  ['a[href$="/customers"]', "customers.view"],
  ['a[href$="/suppliers"]', "suppliers.view purchasing.view"],
  ['a[href$="/expenses"], a[href*="/expenses?"]', "expenses.view expenses.manage"],
  ['a[href$="/realestate"]', "real_estate.view"],
  ['a[href$="/reports"]', "sales.reports.view"],
  ['a[href$="/bank"]', "bank_cash.view"],
  ['a[href$="/users"]', "settings.users.manage"],
  ['a[href$="/roles"]', "settings.roles.manage"],
  ['a[href$="/billing"]', "owner"],
  // Sales
  ['a.dashboard-pos-banner, [data-open-pos-workspace], [data-pos-checkout], [data-pos-complete-sale], [data-open-create-invoice]', "sales.create"],
  ['[data-open-invoices-workspace], [data-open-sales-history-workspace]', "sales.view sales.create"],
  ['[data-open-shift-workspace]', "sales.shifts.view sales.shifts.manage sales.create"],
  ['[data-start-shift-open], [data-close-shift-open]', "sales.shifts.manage sales.create"],
  ['[data-report-export]', "sales.reports.view"],
  ['[data-invoice-mark-sent-btn]', "sales.edit sales.create"],
  ['[data-invoice-mark-paid-btn]', "sales.receive_payment sales.debts.manage"],
  ['[data-invoice-edit-btn]', "sales.edit"],
  ['[data-invoice-cancel-btn], [data-invoice-uncancel-btn], [data-invoice-delete-btn]', "sales.delete"],
  // Stock
  ['[data-stock-quick-add], [data-open-create-item]', "products.create"],
  ['[data-pos-item-add]', "products.create sales.create"],
  ['[data-item-detail-edit-btn]', "products.edit"],
  ['[data-item-detail-delete-btn]', "products.delete"],
  ['[data-item-detail-adjust-btn], [data-open-stock-adjust]', "stock.movements.manage"],
  ['[data-open-movements-workspace]', "stock.movements.view"],
  ['[data-open-warehouses-workspace]', "warehouses.view"],
  ['[data-open-create-warehouse], [data-wh-set-default], [data-wh-edit], [data-wh-delete], [data-wh-transfer]', "warehouses.manage"],
  ['[data-open-create-po], [data-po-receive-btn], [data-po-email-btn], [data-po-cancel-btn], [data-po-uncancel-btn]', "purchasing.manage"],
  // Customers and suppliers
  ['[data-open-create-customer], [data-pos-customer-add]', "customers.manage sales.create"],
  ['[data-detail-edit-btn], [data-detail-delete-btn]', "customers.manage"],
  ['[data-open-create-supplier], [data-supplier-detail-edit-btn], [data-supplier-detail-delete-btn]', "suppliers.manage"],
  ['.profile-topup', "sales.receive_payment laundry.manage"],
  // Expenses, payroll and accounts
  ['[data-expense-open], [data-acc-expense]', "expenses.manage"],
  ['[data-open-payroll-workspace]', "settings.users.manage"],
  ['[data-payroll-prepare], [data-payroll-pay], [data-payroll-save]', "owner"],
  ['[data-expense-category-form], [data-expense-category-status], [data-expense-category-delete]', "owner"],
  ['[data-acc-deposit], [data-acc-withdraw]', "bank_cash.manage"],
  ['[data-open-create-account], [data-acc-transfer], [data-acc-edit], [data-acc-setdefault], [data-acc-delete]', "owner"],
  // Rentals
  [`[data-open-create-property], [data-prop-menu], [data-prop-edit], [data-prop-delete], [data-open-create-unit], [data-unit-edit], [data-unit-menu], [data-unit-delete],
    [data-unit-new-tenancy], [data-unit-restore], [data-prop-restore], [data-lease-edit], [data-td-lease], [data-rate-edit], [data-td-rent-change], [data-deposit-edit], [data-td-deposit-edit], [data-tenancy-end], [data-quick-pay], [data-remind-rent], [data-td-record], [data-td-remind], [data-td-end],
    [data-td-payment-delete], [data-receipt-email], [data-open-create-staff], [data-staff-edit], [data-staff-delete]`, "real_estate.manage"],
  ['[data-terms-edit], [data-terms-section]', "settings.business.manage"],
  // Settings, with the headings of groups that would be left empty
  ['[data-open-smtp-settings]', "settings.smtp.manage"],
  ['[data-open-sms-settings], [data-open-sender-id-modal]', "settings.sms.manage"],
  ['[data-system-settings-accordion]', "settings.smtp.manage settings.sms.manage"],
  ['.set-card:has(a[href$="/bank"])', "bank_cash.view"],
  ['.set-title:has(+ .set-card a[href$="/bank"])', "bank_cash.view"],
  ['.set-card:has(a[href$="/users"])', "settings.users.manage settings.roles.manage"],
  ['.set-title:has(+ .set-card a[href$="/users"])', "settings.users.manage settings.roles.manage"],
];

// True when the role has any of these permissions, or when they are not known yet.
const roleCan = (anyOf) => {
  const user = readStoredJson("zipoo.user", null) || {};
  if (!Array.isArray(user.permissions) || user.role === "superAdmin") return true;
  return anyOf.split(" ").some((permission) => user.permissions.includes(permission));
};

const applyAccessRules = () => {
  let style = document.querySelector("style[data-access-rules]");
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("data-access-rules", "");
    document.head.append(style);
  }
  style.textContent = ACCESS_RULES.filter(([, anyOf]) => !roleCan(anyOf))
    .map(([selector]) => `${selector} { display: none !important; }`).join("\n");
  // The Sales tab opens the till. Someone who may only look at sales gets the sales screen instead.
  const till = document.querySelector('.bottom-nav-item[href$="/sales?workspace=pos"]');
  if (till && !roleCan("sales.create")) till.setAttribute("href", till.getAttribute("href").split("?")[0]);
};

// The owner may have changed the role since this person signed in.
const updateAccess = ({ role, permissions }) => {
  const user = readStoredJson("zipoo.user", null);
  if (!user || !role || !Array.isArray(permissions)) return;
  localStorage.setItem("zipoo.user", JSON.stringify({ ...user, role, permissions }));
  applyAccessRules();
};

document.addEventListener("DOMContentLoaded", () => {
  applyAccessRules();
  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.lang));
  });

  setLanguage(getSavedLanguage()).catch(() => setLanguage(DEFAULT_LANGUAGE));
  initAutoTranslationObserver();
  setupBottomSheet();
  setupQuickPanel();
  setupSupportModal();
  setupSearchSelects();
  setupPasswordTools();
  setupLoginFlow();
  setupForgotPasswordFlow();
  setupResetPasswordFlow();
  setupLocationSelects().finally(setupRegisterFlow);
  setupSettingsPage();
  setupCustomersPage();
  setupSuppliersPage();
  setupCompanyUsersPage();
  setupRolesPage();
  setupBillingPage();
  setupStockPage();
  setupSalesPage();
  setupBankPage();
  setupExpensesPage();
  setupReportsPage();
  setupRealEstatePage();
  setupDashboardPage();
  setupBusinessModules();
  initAmountAutosize();
  updateConnectionStatus();
  registerServiceWorker();
});

window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);
