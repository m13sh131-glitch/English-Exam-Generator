// Translate interface labels only. Route IDs, option values, user work and print
// content remain in their original language. Loaded on demand by the teacher shell.
const words = new Map(
  `Workspace|مساحة العمل
Create|إنشاء
Practice|تدريب
Library|المكتبة
Curriculum library|مكتبة المناهج
Planner|المخطط
Resources|الموارد
Exam Studio|استوديو الاختبارات
Question Bank|بنك الأسئلة
Saved Exams|الاختبارات المحفوظة
Backups|النسخ الاحتياطية
Source Lab|مختبر المصادر
Listening|الاستماع
Game Creator|مصمم الألعاب
Presentations|العروض التقديمية
Classroom|الفصل
Classroom Live|الفصل المباشر
Scanner|الماسح الضوئي
Analytics|تحليل النتائج
Quiz|اختبار قصير
Student|الطالب
Parents|أولياء الأمور
Local AI|الذكاء الاصطناعي المحلي
About|حول التطبيق
Kids Zone|منطقة الأطفال
Books|الكتب
Blueprint|جدول المواصفات
Designer|مصمم الصفحات
New exam|اختبار جديد
Local workspace|مساحة عمل محلية
Offline ready|جاهز للعمل دون اتصال
Offline|دون اتصال
Offline setup unavailable|تعذر إعداد العمل دون اتصال
Update ready|تحديث متاح
Search|بحث
Search workspace (Ctrl K)|البحث في مساحة العمل (Ctrl K)
Search workspace|البحث في مساحة العمل
Toggle theme|تبديل المظهر
Skip to content|انتقل إلى المحتوى
What are you teaching?|ماذا ستدرّس اليوم؟
Plan a lesson, draft questions and follow class progress.|خطط لدرس، وأعدّ أسئلة، وتابع تقدّم طلابك.
Import lesson|استيراد درس
My week|أسبوعي
Browse by grade|تصفح حسب الصف
All grades|كل الصفوف
← All grades|كل الصفوف ←
Elementary|الابتدائية
Middle|المتوسطة
High school|الثانوية
KG|الروضة
Kindergarten|الروضة
General English practice · Includes legacy templates. Review questions before sharing.|تدريبات عامة على اللغة الإنجليزية تشمل نماذج سابقة. راجع الأسئلة قبل مشاركتها.
Build and edit printable assessments|إنشاء الاختبارات القابلة للطباعة وتحريرها
Interactive practice and scoring|تدريب تفاعلي وتصحيح
Search, filter and inspect items|البحث عن الأسئلة وتصفيتها ومراجعتها
Official resource portal|بوابة الموارد الرسمية
Open your saved assessments|فتح اختباراتك المحفوظة
Go to|انتقال إلى
Find a tool, grade or saved exam|ابحث عن أداة أو صف أو اختبار محفوظ
Close|إغلاق
Cancel|إلغاء
Next|التالي
Previous|السابق
Previous revision|النسخة السابقة
Remove|إزالة
Delete|حذف
Open|فتح
Export|تصدير
Replace|استبدال
Results|النتائج
Print|طباعة
Stop|إيقاف
Assessment settings|إعدادات الاختبار
Import exam or worksheet|استيراد اختبار أو ورقة عمل
Grade|الصف
School|المدرسة
Teacher|المعلم
Title|العنوان
Category|الفئة
Term|الفصل الدراسي
Model|النموذج
Questions|الأسئلة
Question|السؤال
Answer distribution|توزيع الإجابات
Questions per page|عدد الأسئلة في الصفحة
Generate new exam|إنشاء اختبار جديد
Save exam|حفظ الاختبار
Generate an exam to preview it.|أنشئ اختبارًا لمعاينته.
Edit questions and pictures|تعديل الأسئلة والصور
Add question|إضافة سؤال
Share teacher content|مشاركة مواد المعلم
Content author|مؤلف المحتوى
License for your content|ترخيص المحتوى
Export exam|تصدير الاختبار
Export worksheet|تصدير ورقة العمل
Design pages|تصميم الصفحات
Review & versions|المراجعة والنماذج
Download PDF|تنزيل PDF
Download answer key PDF|تنزيل مفتاح الإجابة بصيغة PDF
Use in class|استخدام في الفصل
Download DOCX|تنزيل DOCX
Key DOCX|مفتاح الإجابة بصيغة DOCX
Flashcards / slides|بطاقات تعليمية وشرائح
Edit presentation|تعديل العرض
Create game|إنشاء لعبة
Saved on this device|المحفوظات على هذا الجهاز
Review and metadata|المراجعة والبيانات الوصفية
Show answer|إظهار الإجابة
Add picture|إضافة صورة
Remove picture|إزالة الصورة
Picture library|مكتبة الصور
Choose picture|اختيار صورة
Alternative text|النص البديل
Height (px)|الارتفاع بالبكسل
Apply picture|تطبيق الصورة
Assessment blueprint|جدول مواصفات الاختبار
Seed|رمز التوزيع
Prepare versions|إعداد النماذج
Review suggestions|اقتراحات المراجعة
Apply to exam|تطبيق على الاختبار
Undo|تراجع
Redo|إعادة
Recover autosave|استعادة الحفظ التلقائي
Previous save|الحفظ السابق
Clear autosave|مسح الحفظ التلقائي
Export project|تصدير المشروع
Open project|فتح مشروع
Open a paper|فتح ورقة اختبار
Page setup|إعداد الصفحة
Paper|الورق
Columns|الأعمدة
Margins (mm)|الهوامش بالملليمتر
Landscape|أفقي
Compact|تباعد ضيق
Black and white|أبيض وأسود
Header, table and footer|الرأس والجدول والتذييل
School logo|شعار المدرسة
Instructions|التعليمات
Footer|التذييل
Save template|حفظ القالب
Use template|استخدام القالب
Section heading|عنوان القسم
Prompt|نص السؤال
Marks|الدرجات
Answer lines|سطور الإجابة
Start page|بدء صفحة جديدة
Picture|صورة
Move up|نقل لأعلى
Move down|نقل لأسفل
Move section to question|نقل القسم إلى السؤال
Move section|نقل القسم
Show key|عرض مفتاح الإجابة
Show questions|عرض الأسئلة
Print / native text PDF|طباعة أو حفظ ملف PDF نصي
Image PDF fallback|ملف PDF مصوّر احتياطي
Exam page (0 for separate sheet)|صفحة الاختبار (٠ لورقة منفصلة)
Objects overlap. Check their layers.|عناصر متداخلة. تحقق من الطبقات.
Use a different exam page for each drawing.|اختر صفحة اختبار مختلفة لكل رسم.
Missing exam page. Choose a lower page number.|الصفحة غير موجودة. اختر رقمًا أصغر.
Print / PDF|طباعة أو حفظ PDF
Save HTML|حفظ HTML
English + Arabic|الإنجليزية والعربية
Zoom|التكبير
Fit width|ملاءمة العرض
Visual PDF includes a searchable text layer. Word may reflow. Select a question to edit it. Drag it to reorder or use the move controls.|يحتوي ملف PDF على طبقة نصية قابلة للبحث. قد يختلف التخطيط في Word. اختر سؤالًا لتحريره ثم اسحبه أو استخدم أزرار النقل لتغيير ترتيبه.
Visual PDF|ملف PDF مصوّر
Editable DOCX|مستند DOCX قابل للتحرير
Create from a lesson|إنشاء من درس
Listening studio|استوديو الاستماع
PDF pages · up to 100|صفحات PDF حتى ١٠٠ صفحة
PDF OCR|التعرّف على النص في PDF
Selectable text only|النص القابل للتحديد فقط
Scan pages without text|مسح الصفحات التي لا تحتوي على نص
Scan every selected page|مسح كل صفحة محددة
Local OCR language|لغة التعرّف المحلي على النص
English|الإنجليزية
Arabic|العربية
PDF, DOCX, TXT, Markdown or image|ملف PDF أو DOCX أو TXT أو Markdown أو صورة
Chapter or page|الفصل أو الصفحة
Cancel import|إلغاء الاستيراد
Source text|النص المصدر
Listening script|نص الاستماع
Open text in Listening|فتح النص في الاستماع
Rule-based draft|مسودة وفق القواعد
Draft questions|صياغة الأسئلة
Use reviewed questions|استخدام الأسئلة المراجعة
Open in Local AI|فتح في الذكاء الاصطناعي المحلي
Plan this lesson|تخطيط الدرس
Device voice|صوت الجهاز
Repeat|التكرار
Speed|السرعة
▶ Play|▶ تشغيل
Open / refresh local inbox|فتح صندوق التسليم المحلي أو تحديثه
Delete inbox|حذف صندوق التسليم
Delete the inbox and all unmarked files?|هل تريد حذف صندوق التسليم وكل الملفات غير المصححة؟
Start the live host or reopen the inbox.|شغّل الخادم المحلي أو أعد فتح الصندوق.
New questions for these skills|أسئلة جديدة لهذه المهارات
Review all pending drafts before use.|راجع كل المسودات المعلقة قبل الاستخدام.
No fresh matches for this grade and skill.|لا توجد أسئلة جديدة لهذا الصف وهذه المهارة.
Transcript language|لغة التفريغ
General English and Arabic require a local multilingual Whisper model. Basic English covers numbers and colours. Recognition may be wrong. Type or correct the draft yourself.|يتطلب التفريغ العام للإنجليزية والعربية نموذج ويسبر محليًا متعدد اللغات. يقتصر الوضع الأساسي على الأعداد والألوان بالإنجليزية. راجع النص وصححه.
Pronunciation practice|تدريب النطق
Transcribe locally|تحويل التسجيل إلى نص محليًا
Cancel transcription|إلغاء التفريغ
Editable transcript|نص قابل للتحرير
Transcribing locally…|جارٍ تحويل التسجيل محليًا…
Transcription cancelled.|أُلغي تحويل التسجيل.
Review the transcript before using it.|راجع النص قبل استخدامه.
Local speech unavailable. Type a transcript below.|التعرّف المحلي على الكلام غير متاح. اكتب النص أدناه.
No words recognized. Listen again or type below.|لم يتم التعرّف على كلمات. استمع مجددًا أو اكتب أدناه.
Draft changed. Your edits were kept.|تغيّرت المسودة. احتفظنا بتعديلاتك.
Optional local English practice with numbers one to ten and common colours. Recognition may be wrong. Type or correct the draft yourself.|تدريب محلي اختياري على الأعداد الإنجليزية من واحد إلى عشرة والألوان الشائعة. قد تكون النتيجة خاطئة. اكتب النص أو صححه بنفسك.
Record locally|تسجيل محلي
Stop recording|إيقاف التسجيل
Discard|حذف التسجيل
Keep for comparison|الاحتفاظ للمقارنة
Local AI settings|إعدادات الذكاء الاصطناعي المحلي
Test connection|اختبار الاتصال
Use local rules|استخدام القواعد المحلية
Installed model|النموذج المثبت
Task|المهمة
Selected passage · up to 4,000 characters|النص المحدد حتى ٤٠٠٠ حرف
Send to local model|إرسال إلى النموذج المحلي
Unverified draft|مسودة لم تُراجع
Review in Source Lab|مراجعة في مختبر المصادر
Review in Game Creator|مراجعة في مصمم الألعاب
My games|ألعابي
Import a teacher game|استيراد لعبة تعليمية
New game|لعبة جديدة
Game settings|إعدادات اللعبة
Learning objective|هدف التعلم
Format|نوع اللعبة
Difficulty|الصعوبة
Preview game|معاينة اللعبة
Save game|حفظ اللعبة
Export game|تصدير اللعبة
Build from words|إنشاء من كلمات
One clue and answer per line, separated by =|تلميح وإجابة في كل سطر يفصل بينهما =
Add at least four pairs|إضافة أربعة أزواج على الأقل
Car race|سباق سيارات
Football|كرة القدم
Flashcards|بطاقات تعليمية
Typed recall|استرجاع بالكتابة
Build the answer|تكوين الإجابة
Listen and type|استمع واكتب
Resource library|مكتبة الموارد
Preview a local resource or V7 teacher file|معاينة مورد محلي أو ملف معلم من الإصدار السابع
Offline collection|مجموعة متاحة دون اتصال
Search resources|البحث في الموارد
Suggested grade|الصف المقترح
Resource type|نوع المورد
Inspect contents|معاينة المحتويات
Install resource|تثبيت المورد
Installed on this device|الموارد المثبتة على الجهاز
Clear installed resources|مسح الموارد المثبتة
Lesson preparation|تحضير الدروس
Teaching date|تاريخ التدريس
Class|الفصل
Unit|الوحدة
Lesson|الدرس
Teaching strategy|استراتيجية التدريس
Classroom activity|نشاط صفي
Homework|الواجب المنزلي
Assessment|التقويم
Revision|المراجعة
Lesson material|مادة الدرس
Week containing|الأسبوع الذي يشمل
Filter by class|تصفية حسب الفصل
New lesson|درس جديد
Save lesson|حفظ الدرس
Print lesson|طباعة الدرس
Use as template|استخدام كقالب
Open in Source Lab|فتح في مختبر المصادر
Draft revision pack|إعداد حزمة مراجعة
Export reviewed text|تصدير النص بعد المراجعة
Backup and recovery|النسخ الاحتياطي والاستعادة
Download plans|تنزيل الخطط
Restore plans|استعادة الخطط
Delete all plans|حذف كل الخطط
Edit slide|تعديل الشريحة
Add slide|إضافة شريحة
Heading|العنوان
Body or script|المحتوى أو النص
Teacher notes|ملاحظات المعلم
Layout|التخطيط
Answer or definition|الإجابة أو التعريف
Choices · one per line|الخيارات، خيار في كل سطر
Full screen|ملء الشاشة
Save locally|حفظ محلي
Export HTML|تصدير HTML
Export teacher deck|تصدير عرض المعلم
Delete save|حذف المحفوظات
Share a teacher deck or convert to PPTX|مشاركة عرض المعلم أو تحويله إلى PPTX
Host a round|استضافة جولة
Local network setup|إعداد الشبكة المحلية
Time per question (seconds)|وقت السؤال بالثواني
Scoring|احتساب الدرجات
Open lobby|فتح غرفة الانتظار
Close session|إغلاق الجلسة
Download summary CSV|تنزيل ملخص CSV
Start a class activity|بدء نشاط صفي
Activity title|عنوان النشاط
Build an exam|إنشاء اختبار
Listening lesson|درس استماع
From a document|من مستند
Class activity|نشاط الفصل
Download student task|تنزيل مهمة الطالب
Student link|رابط الطالب
Import student responses|استيراد إجابات الطلاب
Activity roster|قائمة طلاب النشاط
Expected codes|الرموز المتوقعة
Save roster|حفظ القائمة
Manage activity|إدارة النشاط
Delete activity and results|حذف النشاط والنتائج
Private gradebook backup|نسخة خاصة من سجل الدرجات
Download gradebook|تنزيل سجل الدرجات
Restore from backup|استعادة نسخة احتياطية
Grade an external paper|تصحيح اختبار ورقي خارجي
Paper title|عنوان الاختبار
Choices per question|عدد الخيارات لكل سؤال
Answer key · up to 100 letters|مفتاح الإجابة حتى ١٠٠ حرف
Exam form|نموذج الاختبار
Optional marks in question order|درجات اختيارية حسب ترتيب الأسئلة
Sheet page|صفحة ورقة الإجابة
Discard pages|تجاهل الصفحات
Finish the current student first.|أكمل صفحات الطالب الحالي أولًا.
This page is already confirmed.|تم تأكيد هذه الصفحة من قبل.
Enter 1–100 letters within the selected choice range.|أدخل من حرف واحد إلى ١٠٠ حرف ضمن نطاق الخيارات المحدد.
Reviewed pages can resume in this tab. Discard before changing students.|استأنف الصفحات المراجعة في علامة التبويب هذه أو احذفها قبل تغيير الطالب.
Resume reviewed pages|استئناف الصفحات المراجعة
Tab storage unavailable.|التخزين في علامة التبويب غير متاح.
Invalid batch. Discard and rescan.|المجموعة غير صالحة. احذفها وأعد المسح.
Resume or discard the saved pages first.|استأنف الصفحات المحفوظة أو احذفها أولًا.
Create paper activity|إنشاء نشاط ورقي
Paper scanner|ماسح أوراق الإجابة
Scan a paper response|مسح ورقة إجابة
Start live camera|تشغيل الكاميرا
Stop camera|إيقاف الكاميرا
Capture for review|التقاط للمراجعة
Download blank sheet|تنزيل ورقة فارغة
Take or choose a photo|التقاط صورة أو اختيارها
Phone camera|كاميرا الهاتف
Skip photo|تخطي الصورة
Reset corners|إعادة تحديد الزوايا
Student code|رمز الطالب
Save reviewed result|حفظ النتيجة بعد المراجعة
Create a class activity|إنشاء نشاط صفي
No responses yet|لا توجد إجابات بعد
Import responses|استيراد الإجابات
Scan paper|مسح الورقة
Excel workbook|مصنف Excel
Student scores|درجات الطلاب
Add responses|إضافة إجابات
Questions by difficulty|الأسئلة حسب الصعوبة
Score distribution|توزيع الدرجات
Report for|تقرير عن
Scores CSV|الدرجات بصيغة CSV
Print report / PDF|طباعة التقرير أو حفظه بصيغة PDF
Distractors and item discrimination|البدائل وتمييز الأسئلة
Start quiz|بدء الاختبار
Task file|ملف المهمة
Open your assignment|افتح مهمتك
Use the file your teacher sent you. Your answers stay on this device until you send your response file.|استخدم الملف الذي أرسله معلمك. تبقى إجاباتك على هذا الجهاز حتى ترسل ملف الإجابات.
Student code (letters, numbers, - or _)|رمز الطالب (أحرف إنجليزية أو أرقام أو - أو _)
Questions answered|عدد الأسئلة التي أجبت عنها
Download responses|تنزيل الإجابات
Send the downloaded response file back to your teacher.|أرسل ملف الإجابات الذي نزّلته إلى معلمك.
Invalid task file.|ملف المهمة غير صالح.
Enter a valid student code.|أدخل رمز طالب صالحًا.
Choose a JSON file under 6 MB.|اختر ملف JSON أصغر من ٦ ميغابايت.
Local English|صوت إنجليزي محلي
Speech is unavailable on this device.|النطق الصوتي غير متاح على هذا الجهاز.
Install a local English device voice for offline playback.|ثبّت صوتًا إنجليزيًا محليًا لتشغيل الصوت دون اتصال.
Starting audio…|جارٍ تشغيل الصوت…
Playing|قيد التشغيل
Finished|اكتمل التشغيل
Playback stopped or voice unavailable.|توقف التشغيل أو أن الصوت غير متاح.
Individual|فردي
Teams|فرق
Reveal|عرض الإجابة
Finish|إنهاء
Next question|السؤال التالي
Answer ·|الإجابة ·
Mean points ·|متوسط النقاط ·
One device · show & reveal|جهاز واحد · عرض وكشف الإجابة
QR join link|رمز الاستجابة السريعة للانضمام
Session closed.|أُغلقت الجلسة.
Start the optional host and open the loopback teacher address.|شغّل الخادم المحلي وافتح عنوان المعلم على جهازه.
Start npm run live on the teacher computer first.|شغّل npm run live على جهاز المعلم أولًا.
Submit answers|إرسال الإجابات
Review an older gradebook edit|مراجعة تعديل قديم لسجل الدرجات
Use only if an older app changed marks. Close older clients first. Only the present gradebook is available here. Check your other backups for missing marks.|استخدم هذا الخيار فقط إذا تغيّرت الدرجات في إصدار قديم. أغلق الإصدارات القديمة أولًا. يظهر السجل الحالي فقط. راجع النسخ الأخرى بحثًا عن درجات مفقودة.
Inspect gradebook conflict|فحص تعارض سجل الدرجات
Download this gradebook|تنزيل سجل الدرجات المعروض
Verify downloaded copy|التحقّق من النسخة المنزّلة
Accept reviewed gradebook|اعتماد السجل بعد المراجعة
No gradebook conflict detected.|لا يوجد تعارض في سجل الدرجات.
Missing gradebook. Restore a trusted backup.|سجل الدرجات مفقود. استعد نسخة موثوقة.
Check each activity and result count. Download a private copy to continue.|تحقّق من كل نشاط وعدد نتائجه. نزّل نسخة خاصة للمتابعة.
Choose the exact copy you just downloaded.|اختر النسخة التي نزّلتها للتوّ دون تعديل.
Private copy verified. Review before accepting.|تم التحقّق من النسخة الخاصة. راجع البيانات قبل الاعتماد.
Gradebook accepted. Retry any pending marks.|تم اعتماد سجل الدرجات. أعد محاولة حفظ الدرجات المعلّقة.
Saved work changed in another tab. Keep your draft. Reload and check Backups.|تغيّر العمل المحفوظ في علامة تبويب أخرى. احتفظ بمسودتك وأعد تحميل الصفحة وتحقّق من النسخ الاحتياطية.
Search questions|البحث في الأسئلة
Private workspace backup|نسخة خاصة من مساحة العمل
Download private backup|تنزيل نسخة خاصة
Includes saved Arabic Phonics World profiles, progress, plans, settings, cards and teacher recordings. Temporary child takes are excluded. Use only trusted private backups.|تتضمن النسخة ملفات المتعلمين والتقدّم والخطط والإعدادات والبطاقات وتسجيلات المعلم في عالم الحروف. لا تشمل تسجيلات الأطفال المؤقتة. استخدم النسخ الخاصة الموثوقة فقط.
Only current saved records are included. Save pending edits and close other tabs first. Settings and previous revisions are excluded.|تتضمن النسخة السجلات الحالية فقط. احفظ التعديلات وأغلق علامات التبويب الأخرى أولًا. لا تشمل إعدادات التطبيق العامة والإصدارات السابقة.
Backup limit in MB|حدّ النسخة الاحتياطية بالميغابايت
Inspect backup|فحص النسخة الاحتياطية
Replace saved workspace|استبدال مساحة العمل المحفوظة
Build an exam first, then come back to play.|أنشئ اختبارًا أولًا ثم عُد لبدء اللعب.
On the teacher computer run|على جهاز المعلم، شغّل
to find your private IP. Run|لمعرفة عنوان الشبكة الخاص. شغّل
and open http://127.0.0.1:8137 here. Use a trusted private network only. The student link uses plain HTTP. Share nicknames and original material only. Stop the server after class.|وافتح http://127.0.0.1:8137 هنا. استخدم شبكة خاصة موثوقة فقط. رابط الطلاب غير مشفّر. استخدم أسماء مستعارة ومواد أصلية فقط، وأوقف الخادم بعد الدرس.
Use private student codes only. Separate with spaces, commas or new lines. Students outside this list can still submit.|استخدم رموزًا خاصة للطلاب فقط، وافصل بينها بمسافات أو فواصل أو أسطر جديدة. يمكن لمن هم خارج القائمة تسليم الإجابات أيضًا.
Send the task file and student link to your class. Students return a response file for grading. Keep the teacher browser data until all responses are graded.|أرسل ملف المهمة ورابط الطالب إلى طلابك. يعيد كل طالب ملف الإجابات للتصحيح. احتفظ ببيانات متصفح المعلم حتى تصحح جميع الإجابات.
Print the matching sheet at A4 size. Check activity code|اطبع الورقة المطابقة بحجم A4. تحقق من رمز النشاط
on each photo.|في كل صورة.
Live answer sheet|معاينة ورقة الإجابة
Waiting for camera permission…|في انتظار إذن استخدام الكاميرا…
Camera disconnected.|انقطع اتصال الكاميرا.
Camera stopped.|توقفت الكاميرا.
Fit all four squares in the frame. Capture stops the camera. No recording is saved.|أظهر المربعات الأربعة داخل الإطار. تتوقف الكاميرا عند الالتقاط ولا يُحفظ أي تسجيل.
Camera unavailable. Check permissions or choose a JPEG or PNG.|تعذر تشغيل الكاميرا. تحقق من الأذونات أو اختر صورة JPEG أو PNG.
Capture failed. Try another photo.|تعذر الالتقاط. جرّب صورة أخرى.
Tap the center of the top left black square.|انقر وسط المربع الأسود العلوي الأيسر.
Tap the top right square.|انقر المربع العلوي الأيمن.
Tap the bottom right square.|انقر المربع السفلي الأيمن.
Tap the bottom left square.|انقر المربع السفلي الأيسر.
Batch complete.|اكتملت معالجة الصور.
Choose JPEG or PNG under 16 MB.|اختر صورة JPEG أو PNG أصغر من ١٦ ميغابايت.
Locating markers…|جارٍ تحديد مواضع العلامات…
Automatic alignment unavailable. Tap the four squares.|تعذرت المحاذاة التلقائية. انقر المربعات الأربعة.
Corner order is incorrect. Reset and tap clockwise.|ترتيب الزوايا غير صحيح. أعد التحديد باتجاه عقارب الساعة.
Select all four corners again.|حدّد الزوايا الأربع مجددًا.
Markers unclear. Tap the four squares clockwise starting at top left.|العلامات غير واضحة. انقر المربعات الأربعة باتجاه عقارب الساعة بدءًا من أعلى اليسار.
Sheet outside frame.|الورقة خارج الإطار.
Sheet ID unreadable or wrong activity. Check the printout or reset corners.|تعذرت قراءة معرّف الورقة أو أن النشاط غير مطابق. تحقق من الورقة المطبوعة أو أعد تحديد الزوايا.
Check|تحقق
Blank|فارغ
I checked the activity code and all answers.|تحققت من رمز النشاط وجميع الإجابات.
Inspect bubble shading|عرض تظليل الدوائر
Each percentage below estimates ink coverage. Check the paper for erasures and corrections.|تقدّر كل نسبة مقدار التظليل داخل الدائرة. راجع آثار المحو والتصحيحات على الورقة.
Go to first unchecked row|انتقل إلى أول صف يحتاج إلى مراجعة
Review all rows and confirm first.|راجع جميع الصفوف وأكّد ذلك أولًا.
Enter 1–40 letters within the selected choice range.|أدخل من حرف واحد إلى ٤٠ حرفًا ضمن نطاق الخيارات المحدد.
Check student code and responses.|تحقق من رمز الطالب والإجابات.
Duplicate student code|رمز الطالب مكرر
Could not save. Export previous results and free space.|تعذر الحفظ. صدّر النتائج السابقة ووفّر مساحة تخزين.
Save exams, class results and rosters, games, family progress, plans, page design, template, slides and installed resources. Includes answers and teacher notes. Store the file privately.|احفظ الاختبارات ونتائج الفصل وقوائم الطلاب والألعاب وتقدّم الأسرة والخطط وتصميم الصفحات والقالب والشرائح والموارد المثبتة. يحتوي الملف على الإجابات وملاحظات المعلم. احتفظ به في مكان خاص.
Only current saved records are included. Save pending edits and close other tabs first. Settings and previous revisions are excluded.|تشمل النسخة السجلات المحفوظة الحالية فقط. احفظ التعديلات وأغلق علامات التبويب الأخرى أولًا. لا تشمل الإعدادات أو الإصدارات السابقة.
Verifying records…|جارٍ التحقق من السجلات…
Backup prepared. Check that the download completed.|أُعدّت النسخة الاحتياطية. تأكد من اكتمال التنزيل.
Invalid workspace backup. No changes applied.|نسخة مساحة العمل غير صالحة. لم تتغير البيانات.
Damaged or unsupported record. Restore a backup.|السجل تالف أو غير مدعوم. استعد نسخة احتياطية.
Workspace exceeds 12 MB. Use individual tool exports.|يتجاوز حجم مساحة العمل ١٢ ميغابايت. صدّر البيانات من كل أداة على حدة.
Workspace changed. Reopen the backup.|تغيرت مساحة العمل. أعد فتح النسخة الاحتياطية.
Cannot read saved work. Keep the original data and export your draft.|تعذّرت قراءة العمل المحفوظ. احتفظ بالبيانات الأصلية وصدّر مسودتك.
Storage full or blocked. Export your draft instead.|مساحة التخزين ممتلئة أو محظورة. صدّر مسودتك.
Saved work changed in another tab. Export your draft, then reload.|تغيّر العمل المحفوظ في علامة تبويب أخرى. صدّر مسودتك ثم أعد تحميل الصفحة.
Check your draft before saving.|تحقق من مسودتك قبل الحفظ.
New lesson · save to keep your changes.|درس جديد · احفظ التغييرات للاحتفاظ بها.
Editing saved lesson.|تعديل درس محفوظ.
Saved on this device.|تم الحفظ على هذا الجهاز.
Planner restored.|تمت استعادة المخطط.
Planner cleared.|تم مسح المخطط.
Document history|سجل المستندات
Saved tool|الأداة المحفوظة
Inspect versions|فحص الإصدارات
Download copy|تنزيل نسخة
Restore version|استعادة الإصدار
No saved versions.|لا توجد إصدارات محفوظة.
Choose a saved tool to inspect up to five versions, newest first. Export before restoring.|اختر أداة لعرض ما يصل إلى خمسة إصدارات بدءًا من الأحدث. صدّر نسخة قبل الاستعادة.
Backup limit in MB|حد حجم النسخة بالميغابايت
Changed in another tab. Keep your draft and reopen this tool.|تغيرت البيانات في علامة تبويب أخرى. احتفظ بالمسودة ثم افتح الأداة مجددًا.
Damaged backup segment.|جزء تالف من النسخة الاحتياطية.
Try a sample class|جرّب فصلًا توضيحيًا
Favorite tools|الأدوات المفضلة
Add current tool to favorites|أضف الأداة الحالية إلى المفضلة
Remove current tool from favorites|أزل الأداة الحالية من المفضلة
Check and edit this draft. Remove the key before sharing.|راجع هذه المسودة وحرّرها. احذف مفتاح الإجابة قبل المشاركة.
Export review JSON|تصدير المراجعة بصيغة JSON
Validation report|تقرير التحقق
Audio waveform|الموجة الصوتية
Latest take|آخر تسجيل
Previous take|التسجيل السابق
Illustration|رسم توضيحي
Reopen|إعادة الفتح
No class activity yet|لا يوجد نشاط صفي بعد
Delete learning history|حذف سجل التعلم
Export progress report|تصدير تقرير التقدم
Learning on this device|التعلم على هذا الجهاز
Marks each|درجة كل سؤال
Minutes|المدة بالدقائق
Objective|الهدف
Question type|نوع السؤال
Semester|الفصل الدراسي
Set the grade in Studio. Difficulty from prompt length is a suggestion until reviewed. By default forms shuffle the same questions.|حدّد الصف في الاستوديو. راجع تقدير الصعوبة المبني على طول السؤال. تستخدم النماذج الأسئلة نفسها بترتيبات مختلفة.
Skill|المهارة
Subject|المادة
Total marks|مجموع الدرجات
Total questions|مجموع الأسئلة
Report for|التقرير الخاص بـ
Whole class|الفصل بأكمله
Distractors and item discrimination|البدائل الخاطئة والقدرة التمييزية للأسئلة
Extra writing pages|صفحات كتابة إضافية
Student pages only. Drag or enter percentages. Positions can overlap. Word uses reading order.|لصفحات الطالب فقط. اسحب العناصر أو أدخل النسب المئوية. قد تتداخل العناصر. يستخدم Word ترتيب القراءة.
Add writing page|إضافة صفحة كتابة
Writing page|صفحة الكتابة
Duplicate page|نسخ الصفحة
Remove page|حذف الصفحة
Layer|الطبقة
New object|عنصر جديد
Add object|إضافة عنصر
Remove object|حذف عنصر
Send to back|نقل إلى الخلف
Bring to front|نقل إلى الأمام
Object text|نص العنصر
Left %|البعد عن اليسار ٪
Top %|البعد عن الأعلى ٪
Width %|العرض ٪
Height %|الارتفاع ٪
Snap to 5% grid|محاذاة لشبكة بنسبة ٥٪
Keep objects inside the printable area.|أبقِ العناصر ضمن المساحة القابلة للطباعة.
Text|نص
Writing lines|سطور للكتابة
Rectangle|مستطيل
Ellipse|شكل بيضاوي
Table|جدول
Picture|صورة
Private class code|رمز الصف الخاص
Reuse a class roster|استخدام قائمة صف سابقة
Copy roster|نسخ القائمة
Use the same class code on related activities. Leave it empty for legacy history. Save after copying.|استخدم رمز الصف نفسه للأنشطة المرتبطة. اتركه فارغًا للسجل السابق. احفظ بعد النسخ.
Percentages use marks on submitted work. Missing activities are listed separately.|تُحسب النسب من درجات الأعمال المسلّمة فقط. تُعرض الأنشطة غير المسلّمة منفصلة.
Download class progress|تنزيل تقدم الصف
Delete code from this class|حذف الرمز من هذا الصف
Written assessment|اختبار كتابي
Teacher marked. Enter a prompt and a private key or rubric. For matching, enter one pair per line separated by a vertical bar. Use True or False for a statement.|يصحّح المعلم الإجابات. اكتب السؤال ودليل التصحيح الخاص. للمطابقة ضع كل زوج في سطر وافصل بينهما بخط عمودي. استخدم True أو False للعبارات.
Paper title|عنوان الاختبار
Add question|إضافة سؤال
Review and save paper|مراجعة الاختبار وحفظه
Question type|نوع السؤال
Key, rubric or pairs|الإجابة أو معايير التصحيح أو الأزواج
Guided composition|تعبير موجّه
Short answer|إجابة قصيرة
True or false|صواب أو خطأ
Matching|مطابقة
Edition|النسخة
Marking guide|دليل التصحيح
Enter written marks|إدخال درجات الاختبار الكتابي
Confirm marks|تأكيد الدرجات
Written responses need teacher marking.|تحتاج الإجابات الكتابية إلى تصحيح المعلم.
Use half marks up to the maximum. All written marks are required.|استخدم درجات بفاصل نصف درجة حتى الحد الأعلى. يجب إدخال كل الدرجات.
Record a mark for every written response.|سجّل درجة لكل إجابة كتابية.
Choose a paper title.|اختر عنوان الاختبار.
Check written prompts, marks and marking guides.|راجع الأسئلة والدرجات وأدلة التصحيح.
Enter 2–6 distinct pairs, one per line.|أدخل من زوجين إلى ستة أزواج مختلفة، كل زوج في سطر.
Workspace restore pending. Keep this draft and finish recovery in another tab.|استعادة مساحة العمل معلّقة. احتفظ بالمسودة وأكمل الاستعادة في علامة تبويب أخرى.
Independent targets|أهداف مستقلة
One target per line|هدف واحد في كل سطر
Use distinct approved items on each form|استخدام أسئلة معتمدة مختلفة لكل نموذج
About this release|حول هذا الإصدار`
    .split('\n')
    .map((line) => line.split('|')),
)

export function arabic(text) {
  if (text === 'Table · separate cells with |') return 'الجدول · افصل الخلايا باستخدام |'
  const layer = /^(\d+) · (Text|Rectangle|Ellipse|Writing lines|Picture|Table)$/.exec(text)
  if (layer) return layer[1] + ' · ' + words.get(layer[2])
  const numbered = /^Question (\d+)$/.exec(text)
  if (numbered) return 'السؤال ' + numbered[1]
  const band = /^Band (\d+)$/.exec(text)
  if (band) return 'الفئة ' + band[1]
  const liveCount = /^(\d+) questions from Exam Studio\. Question marks apply, with no speed bonus\.$/.exec(
    text,
  )
  if (liveCount)
    return 'عدد الأسئلة من استوديو الاختبارات ' + liveCount[1] + '. تُحسب درجات الأسئلة دون مكافأة للسرعة.'
  const scan = /^Q(\d+) · (Marked|Blank|Uncertain|Multiple) (\d+)%$/.exec(text)
  if (scan) {
    const kind = { Marked: 'محدد', Blank: 'فارغ', Uncertain: 'غير مؤكد', Multiple: 'عدة إجابات' }[scan[2]]
    return 'س' + scan[1] + ' · ' + kind + ' ' + scan[3] + '%'
  }
  const photos =
    /^Sheet ID matched\. Check orange rows\. Percentages show the fill gap between the top two choices\. (\d+) more photos\.$/.exec(
      text,
    )
  if (photos)
    return (
      'تطابق معرّف الورقة. راجع الصفوف البرتقالية. توضّح النسب فرق التظليل بين الخيارين الأكثر تظليلًا. الصور المتبقية ' +
      photos[1]
    )
  const saved = /^Saved · (\d+) \/ (\d+)$/.exec(text)
  if (saved) return 'تم الحفظ · ' + saved[1] + ' من ' + saved[2]
  const join = /^Join with code (\d+)$/.exec(text)
  if (join) return 'انضم بالرمز ' + join[1]
  const session =
    /^Connected · (Lobby|Question|Review|Complete) · (\d+) \/ (\d+) answered(?: · (\d+) s)?$/.exec(text)
  if (session) {
    const phase = { Lobby: 'غرفة الانتظار', Question: 'السؤال', Review: 'المراجعة', Complete: 'النتائج' }[
      session[1]
    ]
    return (
      'متصل · ' +
      phase +
      ' · أجاب ' +
      session[2] +
      ' من ' +
      session[3] +
      (session[4] ? ' · ' + session[4] + ' ث' : '')
    )
  }
  const grade = /^Grade (\d+)$/.exec(text)
  if (grade) return 'الصف ' + grade[1]
  const questions = /^(\d+) questions$/.exec(text)
  if (questions) return questions[1] + ' سؤالًا'
  return words.get(text) ?? text
}

// Scope observation to UI controls. Never translate option values, answers,
// imported content, editor fields, gradebook entries or the Kids Zone.
const surfaces = [
  'nav small',
  '[data-view]',
  'button[id]',
  'button[data-trash]',
  'button[data-uninstall]',
  '#setup p',
  '#guide',
  '#cameraStatus',
  '#marks option',
  '#workspaceBackup > p',
  '#gradeStatus',
  '#search[placeholder]',
  '[data-safety]',
  '#historyItems button',
  '#historyItems',
  '#planMessage',
  '#taskHelp',
  '#taskReturn',
  '#take',
  '#speaker option[value=""]',
  '#voiceState',
  '#speechState',
  '#toast',
  '#teams option',
  '#connection',
  '#session [data-live-label]',
  '#commands span',
  '.local',
  '#heading',
  '#crumb',
  '.skip',
  '.banner h2',
  '.banner p',
  '.browse h2',
  '#levels button',
  '.gradeinfo strong',
  '.gradeinfo > span',
  '.grades + p',
  '.service span',
  'label',
  'summary',
  '.panel > h2',
  '.command h2',
  '.command .toolbar button',
  '#inspector h2',
  '#gradeSelect option',
  '#writtenEdition option',
  '.responseKind option',
  '#resourceGrade option',
  '#zoom option',
  '#shapeKind option',
  '#layerIndex option',
  '#learner option[value=""]',
  '#ocrMode option',
  '#ocrLang option',
  '#format option',
  '#preview > p',
  '#work > h2.section',
  '[aria-label]',
  '[data-export]',
  '[data-use]',
  '[data-open]',
  '[data-delete]',
].join(',')
const exclude =
  '#teacherLanguage,#sample fieldset,#take fieldset,#take h2,#quizbody,#drafts,#editor .editorline,.zone,.paper,.folio,#stage,#slides,#reportBody,#resourcePreview pre,#work > h2:first-child:not(.section),[data-library],.quizopt'
const originals = new WeakMap()
let observer
function translateElement(element, enabled) {
  if (!element.matches(surfaces) || element.closest(exclude)) return
  for (const node of element.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE) continue
    const old = originals.get(node)
    if (!enabled) {
      if (old && node.data === old.ar) node.data = old.en
      originals.delete(node)
      continue
    }
    const text = node.data.trim()
    if (!text) continue
    const translated = arabic(text)
    if (text === translated) continue
    const ar = node.data.replace(text, translated)
    originals.set(node, { en: node.data, ar })
    node.data = ar
  }
  const attr = element.getAttributeNode(element.id === 'search' ? 'placeholder' : 'aria-label')
  if (!attr) return
  if (enabled) {
    const ar = arabic(attr.value)
    if (ar !== attr.value) {
      originals.set(attr, { en: attr.value, ar })
      attr.value = ar
    }
  } else {
    const old = originals.get(attr)
    if (old && attr.value === old.ar) attr.value = old.en
    originals.delete(attr)
  }
}
function subtree(root, enabled) {
  if (root.nodeType !== Node.ELEMENT_NODE || root.closest('.zone,.folio,.paper')) return
  translateElement(root, enabled)
  for (const el of root.querySelectorAll(surfaces)) translateElement(el, enabled)
}
export function language(enabled) {
  observer?.disconnect()
  const direction = () => {
    if (document.body.classList.contains('child')) return
    document.documentElement.lang = enabled ? 'ar' : 'en'
    document.documentElement.dir = enabled ? 'rtl' : 'ltr'
  }
  direction()
  document.body.classList.toggle('teacherArabic', enabled)
  subtree(document.body, enabled)
  if (!enabled) return
  observer = new MutationObserver((records) => {
    if (document.body.classList.contains('child')) return
    direction()
    for (const change of records) {
      if (change.type !== 'childList' || !change.target.isConnected) continue
      translateElement(change.target, true)
      for (const node of change.addedNodes) subtree(node, true)
    }
  })
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  })
}
