(function (global) {
  'use strict';

  const TRANSLATIONS = {
    en: {
      pageTitle: 'PixNaga — Photo to PDF, Merge PDF, Split & Unmerge PDF, PDF Compressor & Photo Resizer',
      pageTitle_photo_to_pdf: 'Photo to PDF — PixNaga Studio',
      pageTitle_merge_pdf: 'Merge PDF — PixNaga Studio',
      pageTitle_compress_pdf: 'PDF Compressor — PixNaga Studio',
      pageTitle_split_pdf: 'Split & Unmerge PDF — PixNaga Studio',
      pageTitle_photo_resizer: 'Photo Resizer — PixNaga Studio',
      pageTitle_manual: 'User Manual — PixNaga Studio',
      backHomeBtn: 'Back to Home',
      heroBadge: 'Please Read User Manual',
      heroTitleStart: 'All-in-One ',
      heroTitleAccent: 'Photo & PDF Studio',
      heroTitleEnd: ' for Mobile & Desktop',
      heroSub:
        'Convert 1 to 50 photos to PDF, merge or split up to 100 PDFs, compress PDFs by target %, and resize photos (up to 600 MB per batch).',
      manualBtn: 'User Manual',

      tabPhotoToPdfTitle: 'Photo to PDF',
      tabPhotoToPdfDesc: '1–50 photos (max 600 MB) to PDF',
      tabPhotoToPdfTag: 'Maker',

      tabMergePdfTitle: 'Merge PDF',
      tabMergePdfDesc: 'Combine 2–100 PDFs in order',
      tabMergePdfTag: 'Combine',

      tabCompressPdfTitle: 'PDF Compressor',
      tabCompressPdfDesc: 'Shrink PDF via target % slider',
      tabCompressPdfTag: 'Target %',

      tabSplitPdfTitle: 'Split / Unmerge PDF',
      tabSplitPdfDesc: 'Break merged PDF into N-page parts',
      tabSplitPdfTag: 'Unmerge',

      tabPhotoResizerTitle: 'Photo Resizer',
      tabPhotoResizerDesc: 'Reduce KB/MB size with % slider',
      tabPhotoResizerTag: 'Target %',

      tabManualTitle: 'User Manual',
      tabManualDesc: 'Step-by-step guide (EN / HI)',
      tabManualTag: 'Guide',

      capacityTextImg: '1 – 50 photos • Max 600 MB',
      capacityTextPdf: '1 – 100 PDFs • Max 600 MB',
      uploadHeadingImg: 'Select 1 to 50 Photos (Max 600 MB) or Upload a Photo Folder',
      uploadHeadingPdf: 'Select 1 to 100 PDFs (Max 600 MB) or Upload a PDF Folder',
      uploadHintImg:
        'Supports PNG, JPG, JPEG, WebP, GIF, BMP, SVG, AVIF, JFIF & TIFF. Max 50 photos and 600 MB total (300 MB or less recommended on low-RAM phones).',
      uploadHintPdf:
        'Select up to 100 PDF files (600 MB max total; 300 MB or less recommended on low-RAM devices) or upload a PDF-only folder.',
      selectFilesBtnImg: 'Select Photos (1–50)',
      selectFilesBtnPdf: 'Select PDFs (1–100)',
      addMoreBtnImg: 'Add More Photos (Up to 50)',
      addMoreBtnPdf: 'Add More PDFs (Up to 100)',
      uploadFolderBtn: 'Upload Whole Folder',
      mobileMultiHint:
        'Phone Tip: Tap to checkmark multiple files together (or long-press the 1st file in Files view) to pick files in one go. Low-RAM devices: keep batches under 300 MB.',
      folderNoticeStrong: 'Folder Upload Rule:',
      folderNoticeText:
        'A folder must contain ONLY images OR ONLY PDF files. If a folder mixes photos and PDFs or contains other file types, an error will be shown.',

      queuedTitle: 'Selected Queue',
      clearQueueBtn: 'Clear All',
      stageReading: 'Uploading & Reading Files',
      stageProcessing: 'Processing',
      statusReady: 'Ready',
      statusProcessing: 'Processing...',
      statusUploading: 'Uploading...',
      statusDone: 'Completed',
      metricUploaded: 'Files Uploaded',
      metricPercent: 'Progress',
      metricElapsed: 'Elapsed Time',
      metricRemaining: 'Time Remaining',
      metricEstTotal: 'Est. Total Time',
      cancelBtn: 'Cancel',

      p2pSettingsTitle: 'PDF Page & Export Options',
      labelPageSize: 'Page Size',
      optA4: 'A4 (Standard)',
      optLetter: 'US Letter',
      optFit: 'Fit to Photo Size',
      labelOrientation: 'Orientation',
      optOrientAuto: 'Auto (Match Photo)',
      optOrientPortrait: 'Portrait',
      optOrientLandscape: 'Landscape',
      labelMargin: 'Page Margin',
      optMarginNone: 'No Margin (Edge to Edge)',
      optMarginSmall: 'Small (12pt)',
      optMarginMedium: 'Medium (28pt)',
      labelPdfQuality: 'Image Quality in PDF',
      optQualHigh: 'High Quality (92%)',
      optQualBalanced: 'Balanced (82%)',
      optQualCompact: 'Compact (68%)',
      labelPdfName: 'Output File Name',
      runPhotoToPdf: 'Create PDF Now',

      mergeSettingsTitle: 'Merge PDF Order & Output',
      mergeHint: 'Use the ↑ / ↓ arrows in the list below to arrange PDF sequence before merging.',
      runMergePdf: 'Merge All PDFs into One',

      compressSettingsTitle: 'Target Size % Controller',
      compressSliderLabel: 'Target File Size Percentage',
      compressModeLabel: 'Compression Mode',
      optCompSmart: 'Smart Target Recompress (Hits Low Target %)',
      optCompLossless: 'Fast Lossless Stream Clean',
      liveOrigTotal: 'Original Total:',
      liveEstOutput: 'Live Estimated Target:',
      runCompressPdf: 'Compress PDF(s) Now',

      splitSettingsTitle: 'Split & Unmerge Merged PDF Options',
      splitPagesLabel: 'Pages per Unmerged PDF (N)',
      splitQuickLabel: 'Quick Page Choices:',
      splitRemainderLabel: 'When Extra Remainder Pages Are Left (Odd / Not Divisible):',
      optRemCombined: 'Put all remaining pages together in 1 extra PDF (Recommended)',
      optRemSinglePages: 'Split remaining pages into separate 1-page PDFs',
      splitUploadPrompt: 'Upload a merged PDF to preview how many unmerged PDFs and remainder pages will be created.',
      splitPreviewExact: 'Total {total} pages ÷ {per} pages/PDF = {full} unmerged PDF(s) of {per} page(s) each (0 remainder).',
      splitPreviewRemOne:
        'Total {total} pages ÷ {per} pages/PDF = {full} unmerged PDF(s) of {per} page(s) each + 1 extra PDF with {rem} remaining page(s) ({files} PDFs total).',
      splitPreviewRemMany:
        'Total {total} pages ÷ {per} pages/PDF = {full} unmerged PDF(s) of {per} page(s) each + {rem} extra 1-page PDF(s) ({files} PDFs total).',
      splitBatchHint: '1 output PDF downloads directly; multiple unmerged PDFs pack into "PixNaga-unmerged-pdfs.zip" plus individual download buttons.',
      runSplitPdf: 'Split / Unmerge PDF Now',

      resizerSettingsTitle: 'Target Size % & Dimensions',
      resizerSliderLabel: 'Target Photo Size Percentage',
      resizerDimLabel: 'Resize Dimensions',
      optDimOriginal: 'Keep Original Dimensions',
      optDim1920: 'Max 1920px (Full HD)',
      optDim1280: 'Max 1280px (Web / Social)',
      optDim800: 'Max 800px (Compact)',
      optDimCustom: 'Custom Max Width / Height',
      resizerCustomW: 'Max Width (px)',
      resizerCustomH: 'Max Height (px)',
      resizerFormatLabel: 'Download Format',
      optFmtJpg: 'JPG (.jpg) — Best for Size Reduction',
      optFmtWebp: 'WebP (.webp) — Ultra Small & Sharp',
      optFmtPng: 'PNG (.png) — Lossless',
      optFmtSame: 'Keep Original Format',
      resizerBatchNoteSingle: '1 photo selected: Direct 1-tap download (no folder).',
      resizerBatchNoteMulti: 'Multiple photos selected: Saves all into folder "PixNaga-resized-photos".',
      runPhotoResizer: 'Resize & Compress Photo(s)',

      resultDoneTitle: 'Your Files Are Ready!',
      downloadDirectBtn: 'Download Now',
      downloadZipBtn: 'Download Folder (.zip)',
      individualFilesLabel: 'Or download files individually:',

      errMaxFiles: 'Maximum {max} files allowed per batch. Extra files beyond {max} were skipped.',
      errMaxSize600MB:
        'Total upload limit is 600 MB per batch. Files exceeding the 600 MB limit could not be added.',
      errFolderMaxFiles:
        'This folder contains {count} files, which exceeds the {max}-file limit for this tool. Please select a folder with 1 to {max} files.',
      errFolderMaxSize600MB:
        'This folder size is {size}, which exceeds the 600 MB maximum upload limit. Please select a folder up to 600 MB (300 MB or less recommended for low-RAM devices).',
      errFolderEmpty: 'The selected folder has no supported files.',
      errFolderMixed:
        'Folder Validation Error: A folder must contain ONLY images OR ONLY PDF files. Found mixed or unsupported files ({details}).',
      errInvalidFilesSkipped: '{count} unsupported file(s) were skipped. Only allowed formats are accepted.',
      errUnsupportedImagesSkipped:
        '{count} unsupported or unreadable image file(s) (such as .heic or .tiff on this browser) were skipped.',
      errNeedMin1: 'Please select at least 1 file first.',
      errNeedMin2Merge: 'Please select at least 2 PDF files to merge.',
      errPdfLoadFailed: 'Could not read pages from one of the PDF files.',
      noticeSwitchToPdf:
        'PDF files detected ({count}). Would you like to open Merge PDF, Split / Unmerge PDF, or PDF Compressor?',
      noticeSwitchToImg:
        'Image files detected ({count}). Would you like to open Photo to PDF or Photo Resizer?',
      switchMergeBtn: 'Open Merge PDF',
      switchSplitBtn: 'Open Split / Unmerge PDF',
      switchCompressBtn: 'Open PDF Compressor',
      switchP2PBtn: 'Open Photo to PDF',
      switchResizeBtn: 'Open Photo Resizer',

      manualHeading: 'PixNaga User Manual — How Every Tool Works',
      manualSub: 'Limits, recommendations, and step-by-step instructions for Mobile and Desktop.',
      manualCards: [
        {
          badge: 'Upload Limits & Low-Device Tip',
          title: '50 Photos / 100 PDFs & 600 MB Max Limit',
          items: [
            'Photo tools (Photo to PDF & Photo Resizer) accept 1 to 50 photos per batch and maximum 600 MB total size (files or folder).',
            'PDF tools (Merge PDF, Split/Unmerge PDF & PDF Compressor) accept 1 to 100 PDFs per batch and maximum 600 MB total size (files or folder).',
            'Low-RAM Device Recommendation: If your smartphone or PC has low RAM/memory, keep each batch under 300 MB so the browser runs smoothly without hanging or crashing.',
            'Folder Rule: A folder must contain ONLY images OR ONLY PDFs — mixing both or other file types shows an error.'
          ]
        },
        {
          badge: 'Tool 1 • Photo to PDF',
          title: 'Put 1–50 Photos (Max 600 MB) into One PDF',
          items: [
            'Upload PNG, JPG, JPEG, WebP, GIF, BMP, SVG, AVIF or TIFF photos (up to 50 photos / 600 MB).',
            'If a single photo is over 20 MB, we recommend using Balanced (82%) or Compact (68%) quality—or resizing it first to 15%–25%—so the PDF stays compact while keeping photos crisp.',
            'Use ↑ / ↓ arrows to arrange page order, tap "Create PDF Now", and watch the live % progress bar.'
          ]
        },
        {
          badge: 'Tool 2 • Merge PDF',
          title: 'Combine 2–100 PDFs (Max 600 MB) into One',
          items: [
            'Select 2 to 100 PDF files or a PDF-only folder (total size up to 600 MB; under 300 MB recommended on low-RAM phones).',
            'Arrange sequence using ↑ / ↓ buttons; page counts appear automatically.',
            'Tap "Merge All PDFs into One" and download your combined PDF.'
          ]
        },
        {
          badge: 'Tool 3 • PDF Compressor',
          title: 'Compress 1–100 PDFs with Live Target %',
          items: [
            'Upload 1 to 100 PDFs (up to 600 MB total) and move the circular thumb along the slider line to set your target file size %.',
            'View the live estimated MB/KB output right under the slider.',
            '1 PDF downloads directly; multiple PDFs package cleanly into one ZIP folder.'
          ]
        },
        {
          badge: 'Tool 4 • Split / Unmerge PDF',
          title: 'Break Merged PDF (Even, Odd & Remainder Rule)',
          items: [
            'Upload merged PDF(s) (1–100 files, max 600 MB) and choose how many pages you want in each unmerged PDF (N).',
            'Even example: 50 pages with N = 2 creates 25 separate PDFs of 2 pages each.',
            'Odd / Remainder example: 51 pages with N = 2 creates 25 PDFs of 2 pages each + 1 extra PDF of 1 page. Similarly, 100 pages with N = 3 divides by 3 to create 33 PDFs of 3 pages + 1 remainder PDF of 1 page (or choose 1-page split for remainders).',
            'Download all parts together inside "PixNaga-unmerged-pdfs.zip" or tap any individual part.'
          ]
        },
        {
          badge: 'Tool 5 • Photo Resizer (1% – 100%)',
          title: 'Resize 1–50 Photos & Guide for 20 MB+ Photos',
          items: [
            'Drag the circular slider thumb anywhere from 1% to 100% and watch the live estimated KB/MB update.',
            'For 20 MB+ Large Photos: If a single photo is over 20 MB, setting 10%–25% (e.g. ~2 MB–5 MB) is recommended so size drops strongly while photo details stay sharp even inside PDFs. Use 5%–10% for lightweight sharing, or 1%–4% when ultra-small KB size is needed.',
            '1 photo downloads directly; 2–50 photos package into "PixNaga-resized-photos.zip".'
          ]
        }
      ],

      seoHeading: 'Photo & PDF Tools Directory',
      seoIntro: 'Select any tool below to open its dedicated page.',
      faqItems: [
        {
          q: 'How many photos or PDFs can I select at once?',
          a: 'Photo to PDF and Photo Resizer support 1 to 50 photos (up to 600 MB total). Merge PDF, Split / Unmerge PDF, and PDF Compressor support 1 to 100 PDFs (up to 600 MB total). On low-RAM devices, batches under 300 MB are recommended.'
        },
        {
          q: 'How does Split / Unmerge PDF handle odd or indivisible page counts?',
          a: 'If you split a 51-page merged PDF into 2 pages each, PixNaga creates 25 two-page PDFs plus 1 extra PDF with the remaining 1 page. If you split 100 pages by 3, it creates 33 three-page PDFs plus 1 PDF with the remaining 1 page.'
        },
        {
          q: 'Why does folder upload ask for only images or only PDFs?',
          a: 'Folder uploads validate that every file inside is either an image or a PDF. Mixed folders show an error notice.'
        },
        {
          q: 'How does single vs. batch download work in Photo Resizer and Split PDF?',
          a: 'A single output file gives a direct download button without a ZIP folder. Multiple output files package into a downloadable ZIP folder plus individual file buttons.'
        }
      ],
      footerNote: 'PixNaga — Photo & PDF Tools',
      footerPrivacyLink: 'Privacy Policy',
      footerTermsLink: 'Terms & Disclaimer',
      modalCloseBtn: 'Close',
      privacyModalTitle: 'PixNaga Privacy Policy',
      privacyModalParagraphs: [
        '100% Local Browser Processing: Every photo and PDF file you select is processed locally inside your own browser. Your files are never uploaded, transmitted, or stored on any external server.',
        'No File Storage: PixNaga does not collect, read, or keep copies of your photos or documents. Only your chosen display language (English or Hindi) is saved locally in your browser.',
        'Site Traffic Analytics: If enabled by the site owner, basic analytics only measures anonymous page views and never accesses your selected files.'
      ],
      termsModalTitle: 'Terms of Use & Disclaimer',
      termsModalParagraphs: [
        'Free "As-Is" Utility: PixNaga is provided as a free utility tool on an "as-is" and "as-available" basis without warranties of any kind, express or implied.',
        'Keep Original Backups: Before converting, merging, splitting, compressing, or resizing files, always keep backup copies of your original photos and PDFs.',
        'User Responsibility: You are solely responsible for the files you process and download, and for ensuring you have permission to use those documents or images.'
      ]
    },

    hi: {
      pageTitle: 'PixNaga — फोटो से PDF, PDF मर्ज, PDF अलग करें (Unmerge), PDF कंप्रेसर और फोटो रिसाइज़र',
      pageTitle_photo_to_pdf: 'फोटो से PDF — PixNaga स्टूडियो',
      pageTitle_merge_pdf: 'PDF मर्ज करें — PixNaga स्टूडियो',
      pageTitle_compress_pdf: 'PDF कंप्रेसर — PixNaga स्टूडियो',
      pageTitle_split_pdf: 'PDF अलग करें (Unmerge) — PixNaga स्टूडियो',
      pageTitle_photo_resizer: 'फोटो रिसाइज़र — PixNaga स्टूडियो',
      pageTitle_manual: 'उपयोग गाइड — PixNaga स्टूडियो',
      backHomeBtn: 'होम पर वापस जाएं',
      heroBadge: 'कृपया उपयोग गाइड (User Manual) पढ़ें',
      heroTitleStart: 'ऑल-इन-वन ',
      heroTitleAccent: 'फोटो और PDF स्टूडियो',
      heroTitleEnd: ' मोबाइल और डेस्कटॉप के लिए',
      heroSub:
        '1 से 50 फोटो (अधिकतम 600 MB) को PDF में बदलें, 100 तक PDF मर्ज या अलग (Unmerge) करें, टारगेट % से PDF कंप्रेस करें और 1% तक फोटो रिसाइज़ करें।',
      manualBtn: 'उपयोग गाइड',

      tabPhotoToPdfTitle: 'फोटो से PDF',
      tabPhotoToPdfDesc: '1–50 फोटो (अधिकतम 600 MB) से PDF',
      tabPhotoToPdfTag: 'मेकर',

      tabMergePdfTitle: 'PDF मर्ज करें',
      tabMergePdfDesc: '2–100 PDF को एक में जोड़ें',
      tabMergePdfTag: 'मर्ज',

      tabCompressPdfTitle: 'PDF कंप्रेसर',
      tabCompressPdfDesc: 'टारगेट % स्लाइडर से साइज घटाएं',
      tabCompressPdfTag: 'टारगेट %',

      tabSplitPdfTitle: 'PDF अलग करें (Unmerge)',
      tabSplitPdfDesc: 'मर्ज PDF को मनचाहे पेज में तोड़ें',
      tabSplitPdfTag: 'अनमर्ज',

      tabPhotoResizerTitle: 'फोटो रिसाइज़र',
      tabPhotoResizerDesc: 'टारगेट % स्लाइडर से साइज घटाएं',
      tabPhotoResizerTag: 'टारगेट %',

      tabManualTitle: 'उपयोग गाइड',
      tabManualDesc: 'हर टूल चलाने का आसान तरीका',
      tabManualTag: 'गाइड',

      capacityTextImg: '1 – 50 फोटो • अधिकतम 600 MB',
      capacityTextPdf: '1 – 100 PDF • अधिकतम 600 MB',
      uploadHeadingImg: '1 से 50 फोटो (अधिकतम 600 MB) चुनें या फोटो फ़ोल्डर अपलोड करें',
      uploadHeadingPdf: '1 से 100 PDF (अधिकतम 600 MB) चुनें या PDF फ़ोल्डर अपलोड करें',
      uploadHintImg:
        'PNG, JPG, JPEG, WebP, GIF, BMP, SVG, AVIF, JFIF और TIFF सभी सपोर्टेड हैं। एक बार में अधिकतम 50 फोटो व 600 MB (कम RAM वाले फोन में 300 MB या उससे कम रखने की सलाह है)।',
      uploadHintPdf:
        'एक ही बार में 1 से 100 PDF फ़ाइलें (कुल अधिकतम 600 MB; लो डिवाइस में 300 MB या कम रखें) या पूरा PDF फ़ोल्डर अपलोड करें।',
      selectFilesBtnImg: 'फोटो चुनें (1–50)',
      selectFilesBtnPdf: 'PDF चुनें (1–100)',
      addMoreBtnImg: 'और फोटो जोड़ें (50 तक)',
      addMoreBtnPdf: 'और PDF जोड़ें (100 तक)',
      uploadFolderBtn: 'पूरा फ़ोल्डर अपलोड करें',
      mobileMultiHint:
        'फ़ोन टिप: गैलरी में एक-एक करके फ़ाइल टिक करें (या Files ऐप में पहली फ़ाइल को दबाकर रखें) ताकि एक ही बार में चुन सकें। कम RAM वाले फोन में 300 MB से कम ही चुनें।',
      folderNoticeStrong: 'फ़ोल्डर अपलोड सूचना:',
      folderNoticeText:
        'फ़ोल्डर के अंदर या तो केवल फोटो (Images) हों या केवल PDF फ़ाइलें हों। यदि दोनों मिक्स हों या कोई अन्य फ़ाइल हो तो Error आ जाएगा।',

      queuedTitle: 'चुनी गई फ़ाइलें',
      clearQueueBtn: 'सभी हटाएं',
      stageReading: 'फ़ाइलें अपलोड व जाँची जा रही हैं',
      stageProcessing: 'प्रोसेस हो रहा है',
      statusReady: 'तैयार',
      statusProcessing: 'प्रोसेसिंग...',
      statusUploading: 'अपलोड हो रहा है...',
      statusDone: 'पूरा हुआ',
      metricUploaded: 'अपलोड हुई फ़ाइलें',
      metricPercent: 'पूरा हुआ',
      metricElapsed: 'बीता समय',
      metricRemaining: 'बाकी समय',
      metricEstTotal: 'कुल अनुमानित समय',
      cancelBtn: 'रोकें',

      p2pSettingsTitle: 'PDF पेज और डाउनलोड सेटिंग्स',
      labelPageSize: 'पेज का साइज',
      optA4: 'A4 (स्टैंडर्ड)',
      optLetter: 'US Letter',
      optFit: 'फोटो के बराबर साइज',
      labelOrientation: 'पेज दिशा (Orientation)',
      optOrientAuto: 'ऑटो (फोटो के अनुसार)',
      optOrientPortrait: 'खड़ा (Portrait)',
      optOrientLandscape: 'आड़ा (Landscape)',
      labelMargin: 'पेज किनारा (Margin)',
      optMarginNone: 'कोई मार्जिन नहीं (Full)',
      optMarginSmall: 'छोटा (12pt)',
      optMarginMedium: 'मध्यम (28pt)',
      labelPdfQuality: 'PDF में फोटो क्वालिटी',
      optQualHigh: 'हाई क्वालिटी (92%)',
      optQualBalanced: 'बैलेंस्ड (82%)',
      optQualCompact: 'कंपैक्ट / कम साइज (68%)',
      labelPdfName: 'डाउनलोड फ़ाइल नाम',
      runPhotoToPdf: 'PDF बनाएं',

      mergeSettingsTitle: 'PDF मर्ज क्रम व आउटपुट',
      mergeHint: 'मर्ज करने से पहले नीचे लिस्ट में ↑ / ↓ बटन से PDF का क्रम सेट करें।',
      runMergePdf: 'सभी PDF को एक में मर्ज करें',

      compressSettingsTitle: 'टारगेट साइज % कंट्रोलर',
      compressSliderLabel: 'टारगेट फ़ाइल साइज प्रतिशत (%)',
      compressModeLabel: 'कंप्रेशन तरीका',
      optCompSmart: 'स्मार्ट टारगेट री-कंप्रेस (कम % के लिए बेस्ट)',
      optCompLossless: 'फास्ट लॉसलेस स्ट्रीम क्लीन',
      liveOrigTotal: 'असली कुल साइज:',
      liveEstOutput: 'लाइव अनुमानित साइज:',
      runCompressPdf: 'PDF कंप्रेस करें',

      splitSettingsTitle: 'मर्ज PDF को अलग (Unmerge) करने की सेटिंग',
      splitPagesLabel: 'हर नई PDF में कितने पेज रखें (N)',
      splitQuickLabel: 'जल्दी चुनने के विकल्प:',
      splitRemainderLabel: 'अगर अंत में कुछ पेज शेष (Remainder) बचें तो क्या करें:',
      optRemCombined: 'बचे हुए सभी शेष पेज को 1 अलग PDF में दें (Recommended)',
      optRemSinglePages: 'बचे हुए पेज को 1-1 पेज की अलग PDF में तोड़ें',
      splitUploadPrompt: 'पहले कोई मर्ज PDF अपलोड करें — यहीं पर दिखेगा कि कितनी PDF फाइलें और कितने शेष पेज बनेंगे।',
      splitPreviewExact: 'कुल {total} पेज ÷ {per} पेज/PDF = {full} अलग-अलग PDF फाइलें ({per} पेज प्रति फाइल, कोई शेष नहीं)।',
      splitPreviewRemOne:
        'कुल {total} पेज ÷ {per} पेज/PDF = {full} PDF फाइलें ({per} पेज की) + 1 अतिरिक्त PDF ({rem} शेष पेज की) = कुल {files} PDF फाइलें बनेंगी।',
      splitPreviewRemMany:
        'कुल {total} पेज ÷ {per} पेज/PDF = {full} PDF फाइलें ({per} पेज की) + {rem} अतिरिक्त 1-पेज की PDF = कुल {files} PDF फाइलें बनेंगी।',
      splitBatchHint: '1 PDF होने पर सीधा डाउनलोड मिलेगा; ज़्यादा PDF होने पर "PixNaga-unmerged-pdfs.zip" फ़ोल्डर व अलग-अलग डाउनलोड बटन मिलेंगे।',
      runSplitPdf: 'PDF अलग (Unmerge) करें',

      resizerSettingsTitle: 'टारगेट साइज % और डायमेंशन',
      resizerSliderLabel: 'टारगेट फोटो साइज प्रतिशत (%)',
      resizerDimLabel: 'फोटो रेज़ोल्यूशन बदलें',
      optDimOriginal: 'असली साइज (Dimensions) रखें',
      optDim1920: 'अधिकतम 1920px (Full HD)',
      optDim1280: 'अधिकतम 1280px (वेब/मोबाइल)',
      optDim800: 'अधिकतम 800px (छोटा)',
      optDimCustom: 'कस्टम चौड़ाई / ऊँचाई',
      resizerCustomW: 'अधिकतम चौड़ाई (px)',
      resizerCustomH: 'अधिकतम ऊँचाई (px)',
      resizerFormatLabel: 'डाउनलोड फॉर्मेट चुनें',
      optFmtJpg: 'JPG (.jpg) — कम साइज के लिए बेस्ट',
      optFmtWebp: 'WebP (.webp) — बहुत कम साइज और साफ',
      optFmtPng: 'PNG (.png) — बिना क्वालिटी लॉस',
      optFmtSame: 'असली फॉर्मेट ही रखें',
      resizerBatchNoteSingle: '1 फोटो चुनी है: सीधा 1-टैप डाउनलोड बटन मिलेगा।',
      resizerBatchNoteMulti: 'ज़्यादा फोटो हैं: सभी फोटो "PixNaga-resized-photos" फ़ोल्डर में सेव होंगे।',
      runPhotoResizer: 'फोटो रिसाइज़ व कंप्रेस करें',

      resultDoneTitle: 'आपकी फ़ाइलें तैयार हैं!',
      downloadDirectBtn: 'अभी डाउनलोड करें',
      downloadZipBtn: 'पूरा फ़ोल्डर (.zip) डाउनलोड करें',
      individualFilesLabel: 'या अलग-अलग फ़ाइल डाउनलोड करें:',

      errMaxFiles: 'इस टूल में अधिकतम {max} फ़ाइलें ही चुनी जा सकती हैं। {max} के बाद वाली फ़ाइलें छोड़ दी गईं।',
      errMaxSize600MB:
        'कुल अपलोड सीमा 600 MB है। 600 MB से ज़्यादा होने के कारण अतिरिक्त फ़ाइलें नहीं जोड़ी गईं।',
      errFolderMaxFiles:
        'इस फ़ोल्डर में {count} फ़ाइलें हैं, जबकि इस टूल की सीमा अधिकतम {max} फ़ाइलें हैं। कृपया 1 से {max} फ़ाइलों वाला फ़ोल्डर चुनें।',
      errFolderMaxSize600MB:
        'इस फ़ोल्डर का साइज {size} है, जो अधिकतम 600 MB सीमा से ज़्यादा है। कृपया 600 MB तक का फ़ोल्डर चुनें (कम RAM वाले डिवाइस में 300 MB से कम बेहतर है)।',
      errFolderEmpty: 'चुने गए फ़ोल्डर में कोई सपोर्टेड फ़ाइल नहीं मिली।',
      errFolderMixed:
        'फ़ोल्डर त्रुटि (Error): फ़ोल्डर में या तो केवल फोटो हों या केवल PDF फ़ाइलें। इसमें अलग/मिक्स फ़ाइलें मिलीं ({details})।',
      errInvalidFilesSkipped: '{count} अनसपोर्टेड फ़ाइलें छोड़ दी गईं। केवल सही फॉर्मेट चुनें।',
      errUnsupportedImagesSkipped:
        '{count} अनसपोर्टेड या न खुलने वाली इमेज फ़ाइलें (जैसे इस ब्राउज़र में .heic या .tiff) छोड़ दी गईं।',
      errNeedMin1: 'कृपया पहले कम से कम 1 फ़ाइल चुनें।',
      errNeedMin2Merge: 'मर्ज करने के लिए कम से कम 2 PDF फ़ाइलें चुनें।',
      errPdfLoadFailed: 'PDF के पेज पढ़ने में समस्या आई। कृपया सही PDF चुनें।',
      noticeSwitchToPdf:
        'फ़ोल्डर/फ़ाइलों में PDF मिले ({count})। क्या आप Merge PDF, Split / Unmerge PDF या PDF Compressor खोलना चाहते हैं?',
      noticeSwitchToImg:
        'फ़ोल्डर/फ़ाइलों में फोटो मिले ({count})। क्या आप Photo to PDF या Photo Resizer खोलना चाहते हैं?',
      switchMergeBtn: 'Merge PDF खोलें',
      switchSplitBtn: 'Split / Unmerge PDF खोलें',
      switchCompressBtn: 'PDF Compressor खोलें',
      switchP2PBtn: 'Photo to PDF खोलें',
      switchResizeBtn: 'Photo Resizer खोलें',

      manualHeading: 'PixNaga उपयोग गाइड — वेबसाइट कैसे इस्तेमाल करें',
      manualSub: 'मोबाइल और कंप्यूटर यूज़र्स के लिए सीमा, सुझाव और आसान निर्देश।',
      manualCards: [
        {
          badge: 'अपलोड सीमा व लो-डिवाइस सलाह',
          title: '50 फोटो / 100 PDF और अधिकतम 600 MB नियम',
          items: [
            'फोटो टूल्स (Photo to PDF और Photo Resizer) में एक बार में 1 से 50 फोटो और कुल अधिकतम 600 MB तक (फ़ाइलें या फ़ोल्डर) अपलोड कर सकते हैं।',
            'PDF टूल्स (Merge PDF, Split/Unmerge PDF और PDF Compressor) में 1 से 100 PDF फ़ाइलें और कुल अधिकतम 600 MB तक अपलोड कर सकते हैं।',
            'कम RAM वाले डिवाइस के लिए सुझाव: यदि आपका फोन या लैपटॉप कम RAM का है, तो एक बार में 300 MB से ज़्यादा की फ़ाइलें/फोटो अपलोड न करें ताकि ब्राउज़र हैंग या क्रैश न हो।',
            'फ़ोल्डर नियम: फ़ोल्डर के अंदर केवल फोटो या केवल PDF ही हों; मिक्स होने पर Error आएगा।'
          ]
        },
        {
          badge: 'टूल 1 • फोटो से PDF',
          title: '1–50 फोटो (अधिकतम 600 MB) को एक PDF में बदलें',
          items: [
            'PNG, JPG, JPEG, WebP, GIF, BMP, SVG, AVIF या TIFF फोटो चुनें (अधिकतम 50 फोटो व 600 MB)।',
            'यदि किसी एक फोटो का साइज 20 MB से ज़्यादा हो, तो Balanced (82%) या Compact (68%) क्वालिटी चुनें — या पहले Photo Resizer से 15%–25% पर रिसाइज़ करें ताकि PDF में फोटो साफ दिखे और खराब न हो।',
            '↑ / ↓ बटन से क्रम सेट करें और "PDF बनाएं" दबाकर लाइव % प्रोग्रेस देखें।'
          ]
        },
        {
          badge: 'टूल 2 • PDF मर्ज',
          title: '2–100 PDF (अधिकतम 600 MB) को एक में जोड़ें',
          items: [
            '2 से 100 तक PDF फ़ाइलें या PDF फ़ोल्डर चुनें (अधिकतम 600 MB; लो-RAM फोन में 300 MB से कम रखें)।',
            '↑ / ↓ बटन से क्रम सेट करें और "सभी PDF को एक में मर्ज करें" दबाएं।',
            'सभी PDF जुड़कर एक सिंगल PDF में डाउनलोड हो जाएंगे।'
          ]
        },
        {
          badge: 'टूल 3 • PDF कंप्रेसर',
          title: '1–100 PDF का साइज टारगेट % से घटाएं',
          items: [
            '1 से 100 PDF (अधिकतम 600 MB) चुनें और सीधी लाइन पर बने गोले को खिसकाकर टारगेट प्रतिशत (%) सेट करें।',
            'स्लाइडर के नीचे तुरंत नया अनुमानित MB/KB साइज दिखेगा।',
            '1 PDF सीधे डाउनलोड होगी और ज़्यादा PDF एक ZIP फ़ोल्डर में मिलेंगी।'
          ]
        },
        {
          badge: 'टूल 4 • PDF अलग करें (Unmerge)',
          title: 'मर्ज PDF को तोड़ने और शेष (Remainder) पेज का नियम',
          items: [
            'मर्ज PDF (1–100 फ़ाइलें, अधिकतम 600 MB) अपलोड करें और हर नई PDF में पेज संख्या (N) चुनें।',
            'बराबर पेज (Even) का उदाहरण: अगर PDF में 50 पेज हैं और आप 2 चुनते हैं, तो 2-2 पेज की 25 अलग PDF फाइलें बनेंगी।',
            'विषम / शेष (Odd / Remainder) का उदाहरण: अगर PDF में 51 पेज हैं और आप 2 चुनते हैं, तो 2-2 पेज की 25 PDF बनेंगी और बचा हुआ 1 पेज अलग 1-पेज की PDF में मिलेगा। इसी तरह 100 पेज में 3 चुनने पर 100 को 3 से भाग देकर 3-3 पेज की 33 PDF और बचा हुआ 1 शेष पेज अलग PDF में मिलेगा (या शेष पेज को 1-1 पेज में भी अलग कर सकते हैं)।',
            'तैयार होने पर सभी फाइलें "PixNaga-unmerged-pdfs.zip" फ़ोल्डर और अलग-अलग डाउनलोड बटन से मिलेंगी।'
          ]
        },
        {
          badge: 'टूल 5 • फोटो रिसाइज़र (1% – 100%)',
          title: '1–50 फोटो रिसाइज़ व 20 MB+ फोटो गाइड',
          items: [
            'गोले वाले स्लाइडर को 1% से 100% के बीच कहीं भी ले जाकर मनचाहा साइज चुनें और लाइव KB/MB देखें।',
            '20 MB+ बड़ी फोटो के लिए सुझाव: अगर किसी 1 फोटो का साइज 20 MB से ऊपर है, तो 10%–25% चुनना सबसे बेहतर रहता है — इससे साइज घटकर ~2 MB–5 MB हो जाता है और PDF में डालने पर भी फोटो की क्वालिटी खराब नहीं होती। हल्के शेयरिंग के लिए 5%–10% और बहुत छोटे KB साइज के लिए 1%–4% तक जा सकते हैं।',
            '1 फोटो सीधे डाउनलोड होती है; 2–50 फोटो "PixNaga-resized-photos.zip" फ़ोल्डर में मिलेंगी।'
          ]
        }
      ],

      seoHeading: 'उपलब्ध फोटो और PDF टूल्स',
      seoIntro: 'सीधे किसी भी टूल का अलग पेज खोलने के लिए नीचे विकल्प चुनें।',
      faqItems: [
        {
          q: 'एक बार में कितनी फोटो या PDF चुनी जा सकती हैं?',
          a: 'Photo to PDF और Photo Resizer में 1 से 50 फोटो (कुल अधिकतम 600 MB) चुनी जा सकती हैं। Merge PDF, Split / Unmerge PDF, और PDF Compressor में 1 से 100 PDF (अधिकतम 600 MB) चुन सकते हैं। कम RAM वाले फोन में 300 MB से कम रखना बेहतर है।'
        },
        {
          q: 'अगर मर्ज PDF में 51 या 100 पेज हों और Unmerge करने पर जोड़ा (Pair) न बने तो क्या होगा?',
          a: '51 पेज में 2 चुनने पर 2-2 पेज की 25 PDF और बचा हुआ 1 पेज अलग PDF में मिलेगा। 100 पेज में 3 चुनने पर 3-3 पेज की 33 PDF और शेष 1 पेज अलग PDF में डाउनलोड होगा।'
        },
        {
          q: 'फ़ोल्डर अपलोड में केवल फोटो या केवल PDF होना क्यों ज़रूरी है?',
          a: 'फ़ोल्डर अपलोड करते समय सिस्टम चेक करता है कि अंदर सिर्फ फोटो हैं या सिर्फ PDF। मिक्स होने पर Error सूचना मिलती है।'
        },
        {
          q: '1 फ़ाइल और एक से ज़्यादा फ़ाइल डाउनलोड करने में क्या फर्क है?',
          a: 'अगर 1 आउटपुट फ़ाइल है तो सीधा डाउनलोड बटन मिलता है। कई फ़ाइलें होने पर सभी फ़ाइलें एक ZIP फ़ोल्डर में और अलग-अलग डाउनलोड बटन में मिलती हैं।'
        }
      ],
      footerNote: 'PixNaga — फोटो और PDF टूल्स',
      footerPrivacyLink: 'प्राइवेसी पॉलिसी',
      footerTermsLink: 'नियम व अस्वीकरण (Disclaimer)',
      modalCloseBtn: 'बंद करें',
      privacyModalTitle: 'PixNaga प्राइवेसी पॉलिसी',
      privacyModalParagraphs: [
        '100% आपके ब्राउज़र में प्रोसेसिंग: आप जो भी फोटो या PDF चुनते हैं, वह पूरी तरह आपके ही फ़ोन/कंप्यूटर के ब्राउज़र में प्रोसेस होती है। कोई भी फ़ाइल किसी बाहरी सर्वर पर अपलोड या सेव नहीं की जाती।',
        'कोई फ़ाइल स्टोरेज नहीं: PixNaga आपके दस्तावेज़ या फोटो इकट्ठा या स्टोर नहीं करता। केवल आपकी चुनी हुई भाषा (English या हिंदी) आपके ब्राउज़र में सेव रहती है।',
        'साइट एनालिटिक्स: यदि साइट मालिक द्वारा एनालिटिक्स चालू किया गया हो, तो वह केवल सामान्य पेज विज़िट गिनता है और आपकी किसी भी फ़ाइल तक नहीं पहुँचता।'
      ],
      termsModalTitle: 'उपयोग की शर्तें व अस्वीकरण (Disclaimer)',
      termsModalParagraphs: [
        'निःशुल्क "As-Is" टूल: PixNaga एक मुफ़्त यूटिलिटी टूल है जिसे बिना किसी गारंटी या वारंटी के "जैसा है" (as-is) आधार पर उपलब्ध कराया गया है।',
        'बैकअप ज़रूर रखें: किसी भी फोटो या PDF को बदलने, मर्ज करने, तोड़ने (Unmerge), कंप्रेस या रिसाइज़ करने से पहले अपनी असली फ़ाइलों की एक बैकअप कॉपी सुरक्षित रखें।',
        'यूज़र की ज़िम्मेदारी: आप जिन फ़ाइलों को प्रोसेस और डाउनलोड करते हैं, उनकी पूरी ज़िम्मेदारी आपकी है।'
      ]
    }
  };

  global.PIXNAGA_I18N = TRANSLATIONS;
})(window);
