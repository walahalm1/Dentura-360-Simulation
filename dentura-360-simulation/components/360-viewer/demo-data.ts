import { Assessment } from "./types";

// =========================
// Demo Data (replace with your data)
// =========================
export const demoAssessment: Assessment = {
  "id": "assessment_00",
  "title": "Dentura Pilot Assessment",
  "description": "Assessment covering basic identification, instrument use, diagnosis and infection control",
  "category": "dentistry",
  "difficulty": "medium",
  "timeLimit": 20,
  "maxAttempts": 2,
  "passingScore": 7,
  "showResults": "after_completion",
  "allowReview": true,
  "adaptiveEnabled": false,
  "adaptiveDifficultyAdjustment": false,
  "adaptivePersonalizedFeedback": false,
  "adaptiveSequencing": false,
  "availableFrom": "",
  "dueDate": "",
  "createdBy": "system",
  "createdAt": "2025-10-07T21:43:26.011045Z",
  "updatedAt": "2025-10-07T21:43:26.011045Z",
  "tags": [
    "Dentura",
    "Pilot"
  ],
  "status": "draft",
  "type": "mixed",
  "scenarioCount": 6,
  "scenarios": [
    {
      "id": "scenario_013",
      "title": "Dental Syringe Identification and Use",
      "description": "Identification and basic usage of a dental aspirating syringe",
      "category": "instrument training",
      "difficulty": "easy",
      "type": "regular-image",
      "estimatedDuration": 2,
      "totalPoints": 3,
      "tags": [
        "syringe",
        "local anesthesia"
      ],
      "isPublished": true,
      "mediaUrl": "./assests/Dentura/IMG_0528.JPG",
      "createdAt": "2025-10-07T21:43:26.011045Z",
      "updatedAt": "2025-10-07T21:43:26.011045Z",
      "hotspots": [
        {
          "id": "hotspot_061",
          "title": "Identify the instrument shown in the image / حدد الأداة الموضحة في الصورة",
          "type": "choice",

          "yaw": 0,
          "pitch": 0
          ,
          "content": "",
          "points": 1,
          "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
          "choices": [
            {
              "id": "choice_00001",
              "text": "A) Aspirating syringe / حقنة شفاطة",
              "correct": true,
              "explanation": "The aspirating syringe is used to aspirate the fluid from the mouth."
            },
            {
              "id": "choice_00002",
              "text": "B) Mouth mirror / مرآة فموية",
              "correct": false,
              "explanation": "The mouth mirror is used to reflect light and view the mouth."
            },
            {
              "id": "choice_00003",
              "text": "C) Excavator / مجرف",
              "correct": false,
              "explanation": "The excavator is used to excavate the tissue from the mouth."
            },
            {
              "id": "choice_00004",
              "text": "D) Suction tip / جهاز الشفط",
              "correct": false,
              "explanation": ""
            }
          ]
        },
        {
          "id": "hotspot_062",
          "title": "What is the primary use of this instrument? / ما هو الاستخدام الرئيسي لهذه الأداة؟",
          "type": "choice",

          "yaw": 0,
          "pitch": 0
          ,
          "content": "",
          "points": 1,
          "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
          "choices": [
            {
              "id": "choice_00005",
              "text": "A) Administer local anesthesia / إعطاء التخدير الموضعي",
              "correct": true,
              "explanation": ""
            },
            {
              "id": "choice_00006",
              "text": "B) Provide suction / شفط اللعاب",
              "correct": false,
              "explanation": ""
            },
            {
              "id": "choice_00007",
              "text": "C) Mix restorative material / خلط مواد الحشو",
              "correct": false,
              "explanation": ""
            },
            {
              "id": "choice_00008",
              "text": "D) Retract cheeks / إبعاد الخدود",
              "correct": false,
              "explanation": ""
            }
          ]
        },
        {
          "id": "hotspot_063",
          "title": "Which part engages the rubber stopper to aspirate? / أي جزء يثبت بالمطاط لعملية الشفط؟",
          "type": "choice",

          "yaw": 0,
          "pitch": 0
          ,
          "content": "",
          "points": 1,
          "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
          "choices": [
            {
              "id": "choice_00009",
              "text": "A) Barrel / أسطوانة",
              "correct": false,
              "explanation": ""
            },
            {
              "id": "choice_00010",
              "text": "B) Harpoon / رأس السن",
              "correct": true,
              "explanation": ""
            },
            {
              "id": "choice_00011",
              "text": "C) Finger rings / حلقات الأصابع",
              "correct": false,
              "explanation": ""
            },
            {
              "id": "choice_00012",
              "text": "D) Needle hub / قاعدة الإبرة",
              "correct": false,
              "explanation": ""
            }
          ]
        },
        {
          "id": "hotspot_064",
          "title": "Which injection technique commonly uses this syringe? / أي تقنية حقن تستخدم هذه الحقنة عادة؟",
          "type": "choice",

          "yaw": 0,
          "pitch": 0,
          "content": "",
          "points": 1,
          "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
          "choices": [
            {
              "id": "choice_00013",
              "text": "A) Infiltration / تخدير موضعي",
              "correct": true,
              "explanation": ""
            },
        {
          "id": "choice_00014",
          "text": "B) Root canal irrigation / شطف قناة الجذر",
          "correct": false,
          "explanation": ""
        },
        {
          "id": "choice_00015",
          "text": "C) Extraction force / خلع",
          "correct": false,
          "explanation": ""
        },
        {
          "id": "choice_00016",
          "text": "D) Impression taking / أخذ الطبعة",
          "correct": false,
          "explanation": ""
        }
      ]
    },
    {
      "id": "hotspot_065",
      "title": "Choose the recommended sterile handling step for this instrument. / اختر الخطوة الموصى بها للتعقيم",
      "type": "choice",

      "yaw": 0,
      "pitch": 0
      ,
      "content": "",
      "points": 1,
      "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
      "choices": [
        {
          "id": "choice_00017",
          "text": "A) Wrap in autoclave pouch / تغليف في كيس التعقيم",
          "correct": true,
          "explanation": ""
        },
    {
      "id": "choice_00018",
      "text": "B) Wipe with cloth / مسحه بقطعة قماش",
      "correct": false,
      "explanation": ""
    },
    {
      "id": "choice_00019",
      "text": "C) Soak in bleach / نقعه في مادة مبيضة",
      "correct": false,
      "explanation": ""
    },
    {
      "id": "choice_00020",
      "text": "D) Leave exposed / تركه مكشوف",
      "correct": false,
      "explanation": ""
    }
  ]
},
  {
    "id": "hotspot_111",
    "title": "Identify the instrument shown in the image / حدد الأداة الموضحة في الصورة",
    "type": "choice",

    "yaw": 60,
    "pitch": 15
          ,
    "content":"",
    "points": 1,
    "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
    "choices": [
      {
        "id": "choice_00201",
        "text": "A) Aspirating dental syringe ",
        "correct": true,
        "explanation":""            },
  {
    "id": "choice_00202",
    "text": "B) Mouth mirror ",
    "correct": false,
    "explanation":""            },
  {
    "id": "choice_00203",
    "text": "C) Excavator ",
    "correct": false,
    "explanation":""            },
  {
    "id": "choice_00204",
    "text": "D) Saliva ejector ",
    "correct": false,
    "explanation":""            }
          ]
        },
{
  "id": "hotspot_112",
    "title": "What is the primary use of this instrument? / ما هو الاستخدام الرئيسي لهذه الأداة؟",
      "type": "choice",

        "yaw": 90,
          "pitch": -5
            ,
            "content": "",
              "points": 1,
                "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
                  "choices": [
                    {
                      "id": "choice_00205",
                      "text": "A) Administer local anesthesia ",
                      "correct": true,
                      "explanation": ""
                    },
{
  "id": "choice_00206",
    "text": "B) Provide suction ",
      "correct": false,
        "explanation": ""
},
{
  "id": "choice_00207",
    "text": "C) Mix restorative material ",
      "correct": false,
        "explanation": ""
},
{
  "id": "choice_00208",
    "text": "D) Retract cheeks ",
      "correct": false,
        "explanation": ""
}
          ]
        },
{
  "id": "hotspot_113",
    "title": "Which part of the syringe engages the rubber stopper to aspirate? / أي جزء من الحقنة يثبت بالمطاط لعملية الشفط؟",
      "type": "choice",

        "yaw": 120,
          "pitch": 20
            ,
            "content": "",
              "points": 1,
                "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
                  "choices": [
                    {
                      "id": "choice_00209",
                      "text": "A) Barrel ",
                      "correct": false,
                      "explanation": ""
                    },
                    {
                      "id": "choice_00210",
                      "text": "B) Harpoon ",
                      "correct": true,
                      "explanation": ""
                    },
{
  "id": "choice_00211",
    "text": "C) Finger rings ",
      "correct": false,
        "explanation": ""
},
{
  "id": "choice_00212",
    "text": "D) Needle hub ",
      "correct": false,
        "explanation": ""
},
          ]
        }
      ]
    },
    {
      "id": "scenario_014",
      "title": "Dental Syringe Identification and Use",
      "description": "Identification and basic usage of a dental aspirating syringe",
      "category": "instrument training",
      "difficulty": "easy",
      "type": "regular-image",
      "estimatedDuration": 2,
      "totalPoints": 3,
      "tags": [
        "syringe",
        "local anesthesia"
      ],
      "isPublished": true,
      "mediaUrl": "./assests/Dentura/IMG_0528.JPG",
      "createdAt": "2025-10-07T21:43:26.011045Z",
      "updatedAt": "2025-10-07T21:43:26.011045Z",
      "hotspots": [
        {
          "id": "hotspot_061",
          "title": "Identify the instrument shown in the image / حدد الأداة الموضحة في الصورة",
          "type": "choice",

          "yaw": 0,
          "pitch": 0
          ,
          "content": "",
          "points": 1,
          "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
          "choices": [
            {
              "id": "choice_00001",
              "text": "A) Aspirating syringe / حقنة شفاطة",
              "correct": true,
              "explanation": "The aspirating syringe is used to aspirate the fluid from the mouth."
            },
            {
              "id": "choice_00002",
              "text": "B) Mouth mirror / مرآة فموية",
              "correct": false,
              "explanation": "The mouth mirror is used to reflect light and view the mouth."
            },
            {
              "id": "choice_00003",
              "text": "C) Excavator / مجرف",
              "correct": false,
              "explanation": "The excavator is used to excavate the tissue from the mouth."
            },
            {
              "id": "choice_00004",
              "text": "D) Suction tip / جهاز الشفط",
              "correct": false,
              "explanation": ""
            }
          ]
        },
        {
          "id": "hotspot_062",
          "title": "What is the primary use of this instrument? / ما هو الاستخدام الرئيسي لهذه الأداة؟",
          "type": "choice",

          "yaw": 0,
          "pitch": 0
          ,
          "content": "",
          "points": 1,
          "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
          "choices": [
            {
              "id": "choice_00005",
              "text": "A) Administer local anesthesia / إعطاء التخدير الموضعي",
              "correct": true,
              "explanation": ""
            },
            {
              "id": "choice_00006",
              "text": "B) Provide suction / شفط اللعاب",
              "correct": false,
              "explanation": ""
            },
            {
              "id": "choice_00007",
              "text": "C) Mix restorative material / خلط مواد الحشو",
              "correct": false,
              "explanation": ""
            },
            {
              "id": "choice_00008",
              "text": "D) Retract cheeks / إبعاد الخدود",
              "correct": false,
              "explanation": ""
            }
          ]
        },
        {
          "id": "hotspot_063",
          "title": "Which part engages the rubber stopper to aspirate? / أي جزء يثبت بالمطاط لعملية الشفط؟",
          "type": "choice",

          "yaw": 0,
          "pitch": 0
          ,
          "content": "",
          "points": 1,
          "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
          "choices": [
            {
              "id": "choice_00009",
              "text": "A) Barrel / أسطوانة",
              "correct": false,
              "explanation": ""
            },
            {
              "id": "choice_00010",
              "text": "B) Harpoon / رأس السن",
              "correct": true,
              "explanation": ""
            },
            {
              "id": "choice_00011",
              "text": "C) Finger rings / حلقات الأصابع",
              "correct": false,
              "explanation": ""
            },
            {
              "id": "choice_00012",
              "text": "D) Needle hub / قاعدة الإبرة",
              "correct": false,
              "explanation": ""
            }
          ]
        },
        {
          "id": "hotspot_064",
          "title": "Which injection technique commonly uses this syringe? / أي تقنية حقن تستخدم هذه الحقنة عادة؟",
          "type": "choice",

          "yaw": 0,
          "pitch": 0,
          "content": "",
          "points": 1,
          "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
          "choices": [
            {
              "id": "choice_00013",
              "text": "A) Infiltration / تخدير موضعي",
              "correct": true,
              "explanation": ""
            },
        {
          "id": "choice_00014",
          "text": "B) Root canal irrigation / شطف قناة الجذر",
          "correct": false,
          "explanation": ""
        },
        {
          "id": "choice_00015",
          "text": "C) Extraction force / خلع",
          "correct": false,
          "explanation": ""
        },
        {
          "id": "choice_00016",
          "text": "D) Impression taking / أخذ الطبعة",
          "correct": false,
          "explanation": ""
        }
      ]
    },
    {
      "id": "hotspot_065",
      "title": "Choose the recommended sterile handling step for this instrument. / اختر الخطوة الموصى بها للتعقيم",
      "type": "choice",

      "yaw": 0,
      "pitch": 0
      ,
      "content": "",
      "points": 1,
      "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
      "choices": [
        {
          "id": "choice_00017",
          "text": "A) Wrap in autoclave pouch / تغليف في كيس التعقيم",
          "correct": true,
          "explanation": ""
        },
    {
      "id": "choice_00018",
      "text": "B) Wipe with cloth / مسحه بقطعة قماش",
      "correct": false,
      "explanation": ""
    },
    {
      "id": "choice_00019",
      "text": "C) Soak in bleach / نقعه في مادة مبيضة",
      "correct": false,
      "explanation": ""
    },
    {
      "id": "choice_00020",
      "text": "D) Leave exposed / تركه مكشوف",
      "correct": false,
      "explanation": ""
    }
  ]
},
  {
    "id": "hotspot_111",
    "title": "Identify the instrument shown in the image / حدد الأداة الموضحة في الصورة",
    "type": "choice",

    "yaw": 60,
    "pitch": 15
          ,
    "content":"",
    "points": 1,
    "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
    "choices": [
      {
        "id": "choice_00201",
        "text": "A) Aspirating dental syringe ",
        "correct": true,
        "explanation":""            },
  {
    "id": "choice_00202",
    "text": "B) Mouth mirror ",
    "correct": false,
    "explanation":""            },
  {
    "id": "choice_00203",
    "text": "C) Excavator ",
    "correct": false,
    "explanation":""            },
  {
    "id": "choice_00204",
    "text": "D) Saliva ejector ",
    "correct": false,
    "explanation":""            }
          ]
        },
{
  "id": "hotspot_112",
    "title": "What is the primary use of this instrument? / ما هو الاستخدام الرئيسي لهذه الأداة؟",
      "type": "choice",

        "yaw": 90,
          "pitch": -5
            ,
            "content": "",
              "points": 1,
                "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
                  "choices": [
                    {
                      "id": "choice_00205",
                      "text": "A) Administer local anesthesia ",
                      "correct": true,
                      "explanation": ""
                    },
{
  "id": "choice_00206",
    "text": "B) Provide suction ",
      "correct": false,
        "explanation": ""
},
{
  "id": "choice_00207",
    "text": "C) Mix restorative material ",
      "correct": false,
        "explanation": ""
},
{
  "id": "choice_00208",
    "text": "D) Retract cheeks ",
      "correct": false,
        "explanation": ""
}
          ]
        },
{
  "id": "hotspot_113",
    "title": "Which part of the syringe engages the rubber stopper to aspirate? / أي جزء من الحقنة يثبت بالمطاط لعملية الشفط؟",
      "type": "choice",

        "yaw": 120,
          "pitch": 20
            ,
            "content": "",
              "points": 1,
                "pictureUrl": "./assests/Dentura/IMG_0528.JPG",
                  "choices": [
                    {
                      "id": "choice_00209",
                      "text": "A) Barrel ",
                      "correct": false,
                      "explanation": ""
                    },
                    {
                      "id": "choice_00210",
                      "text": "B) Harpoon ",
                      "correct": true,
                      "explanation": ""
                    },
{
  "id": "choice_00211",
    "text": "C) Finger rings ",
      "correct": false,
        "explanation": ""
},
{
  "id": "choice_00212",
    "text": "D) Needle hub ",
      "correct": false,
        "explanation": ""
},
          ]
        }
      ]
    },
  ]
};  