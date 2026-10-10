export default {
  builder: {
    steps: {
      personal: 'المعلومات الشخصية', education: 'التعليم', experience: 'الخبرة',
      skills: 'المهارات', languages: 'اللغات', certifications: 'الشهادات', summary: 'الملخص'
    },
    titlePh: 'عنوان السيرة (مثل: مهندس برمجيات)',
    fullName: 'الاسم الكامل', email: 'البريد الإلكتروني', phone: 'الهاتف', city: 'المدينة',
    school: 'الجامعة أو المدرسة', degree: 'الدرجة', startYear: 'سنة البداية', endYear: 'سنة النهاية',
    company: 'الشركة', role: 'المسمى الوظيفي', start: 'البداية', end: 'النهاية',
    achievements: 'الإنجازات (إنجاز في كل سطر)',
    remove: 'حذف', addEducation: '+ إضافة تعليم', addExperience: '+ إضافة خبرة', addLanguage: '+ إضافة لغة',
    skillsPh: 'مهارة في كل سطر (مثل: JavaScript)', language: 'اللغة', level: 'المستوى',
    levels: { Native: 'اللغة الأم', Fluent: 'طلق', Advanced: 'متقدم', Intermediate: 'متوسط', Basic: 'مبتدئ' },
    certPh: 'شهادة في كل سطر', summaryPh: 'ملخص قصير عنك (جملتان إلى ثلاث)',
    back: 'رجوع', saveNext: 'حفظ والتالي', saveFinish: 'حفظ وإنهاء', cancel: 'إلغاء',
    saved: 'تم الحفظ', saveError: 'تعذّر الحفظ، هل الخادم يعمل؟'
  },
  analyze: {
    title: 'اقتراحات الذكاء الاصطناعي', backDash: 'العودة إلى الصفحة الرئيسية', editResume: 'تعديل السيرة',
    hint: 'هذه اقتراحات وليست أوامر، وأنت من يقرر ما تقبله.',
    loading: 'جارٍ تحليل سيرتك...', none: 'لا توجد اقتراحات. أضف تفاصيل أكثر إلى سيرتك.',
    accept: 'قبول', edit: 'تعديل', done: 'تم', dismiss: 'رفض',
    accepted: 'تم القبول', dismissed: 'تم الرفض', applied: 'تم تطبيق الاقتراح على سيرتك',
    notFound: 'تعذّر إيجاد النص الأصلي في سيرتك. انسخ الاقتراح يدوياً.',
    saveError: 'تعذّر الحفظ، هل الخادم يعمل؟',
    aiError: 'فشلت خدمة الذكاء الاصطناعي، حاول مرة أخرى',
    sections: { summary: 'الملخص', education: 'التعليم', experience: 'الخبرة', skills: 'المهارات' }
  },
  match: {
    title: 'مطابقة الوظيفة', backDash: 'العودة إلى الصفحة الرئيسية', editResume: 'تعديل السيرة',
    paste: 'الصق وصف الوظيفة (من LinkedIn أو Indeed أو صفحة وظائف الشركة):',
    placeholder: 'الصق وصف الوظيفة هنا...',
    check: 'احسب المطابقة', checking: 'جارٍ الحساب...',
    noKnown: 'لم نجد مهارات معروفة في نص الوظيفة، لذلك تعتمد النتيجة على الكلمات المفتاحية فقط.',
    breakdown: 'تفصيل النتيجة', required: 'المهارات المطلوبة', preferred: 'المهارات المفضلة',
    keywords: 'كلمات الوظيفة', years: 'سنوات الخبرة',
    matched: 'مهارات عندك (متطابقة)', missing: 'مهارات ناقصة',
    none: 'لم يُعثر على شيء.', nothingMissing: 'لا ينقصك شيء.',
    tip: 'أضف المهارة الناقصة إلى سيرتك فقط إذا كانت عندك فعلاً. وإلا فاعتبرها شيئاً تتعلمه.',
    previous: 'المحاولات السابقة',
    tooShort: 'الصق وصفاً أطول للوظيفة (50 حرفاً على الأقل)'
  }
};
