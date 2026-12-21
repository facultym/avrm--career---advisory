/* ProvenPath — service connections.
   Leave a value as null to use the built-in fallback that runs in the browser.
   aiOutlineEndpoint: POST { course, syllabus } → { modules:[{title, lessons:[{title, skills:[]}]}], scenes:[{title, points, script}], quiz:[{q,o,a,e}], rubric:[] }
   (e.g. an API Gateway + Lambda calling Amazon Bedrock in ap-south-1). */
window.PP_CONFIG = {
  aiOutlineEndpoint: null,
  pdfjsUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs",
  pdfjsWorkerUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs"
};
