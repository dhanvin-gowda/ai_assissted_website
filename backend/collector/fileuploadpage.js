import dotenv from "dotenv";

dotenv.config();

const fileuploadpage = async (req, res) => {
   if (req.file) {
      try {
         const B64_content = req.file.buffer.toString("base64");
         console.log("sending file")
         const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent",
            {
               method: "post",
               headers: {
                  "content-type": "application/json",
                  "x-goog-api-key": `${process.env.GOOGLE_GEMINI_API}`,
               },
               body: JSON.stringify({
                  contents: [
                     {
                        role: "user",
                        parts: [
                           {
                              inline_data: {
                                 mime_type: req.file.mimetype,
                                 data: B64_content,
                              }
                           },
                           {
                              text: "make short notes of this document",
                           }
                        ]
                     }
                  ]
               })
            }
         )
         const send_summarize = await response.json();
         console.log(send_summarize)
         if (!response.ok) {
            return res.status(400).json({ invalid_response: "invalid response is sent" })
         }
         return res.status(201).json({ message: send_summarize.candidates[0].content.parts[0].text })
      }
      catch (err) {
         console.log(err)
      }
   }
}

export { fileuploadpage }
