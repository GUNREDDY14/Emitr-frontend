import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Upload, Mic, MicOff, User, Info } from "lucide-react";

interface TranscriptInputProps {
  transcript: string;
  setTranscript: (value: string) => void;
  onProcessTranscript: (patientName?: string, metadata?: object) => void;
  isProcessing: boolean;
}

export const TranscriptInput = ({ 
  transcript, 
  setTranscript, 
  onProcessTranscript, 
  isProcessing 
}: TranscriptInputProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [patientName, setPatientName] = useState("");
  const [metadata, setMetadata] = useState("");

  const sampleTranscript = `Physician: Good morning, Ms. Jones. How are you feeling today?

Patient: Good morning, doctor. I'm doing better, but I still have some discomfort now and then.

Physician: I understand you were in a car accident last September. Can you walk me through what happened?

Patient: Yes, it was on September 1st, around 12:30 in the afternoon. I was driving from Cheadle Hulme to Manchester when I had to stop in traffic. Out of nowhere, another car hit me from behind, which pushed my car into the one in front.

Physician: That sounds like a strong impact. Were you wearing your seatbelt?

Patient: Yes, I always do.

Physician: What did you feel immediately after the accident?

Patient: At first, I was just shocked. But then I realized I had hit my head on the steering wheel, and I could feel pain in my neck and back almost right away.

Physician: Did you seek medical attention at that time?

Patient: Yes, I went to Moss Bank Accident and Emergency. They checked me over and said it was a whiplash injury, but they didn't do any X-rays. They just gave me some advice and sent me home.

Physician: How did things progress after that?

Patient: The first four weeks were rough. My neck and back pain were really bad—I had trouble sleeping and had to take painkillers regularly. It started improving after that, but I had to go through ten sessions of physiotherapy to help with the stiffness and discomfort.

Physician: That makes sense. Are you still experiencing pain now?

Patient: It's not constant, but I do get occasional backaches. It's nothing like before, though.

Physician: That's good to hear. Have you noticed any other effects, like anxiety while driving or difficulty concentrating?

Patient: No, nothing like that. I don't feel nervous driving, and I haven't had any emotional issues from the accident.

Physician: And how has this impacted your daily life? Work, hobbies, anything like that?

Patient: I had to take a week off work, but after that, I was back to my usual routine. It hasn't really stopped me from doing anything.

Physician: That's encouraging. Let's go ahead and do a physical examination to check your mobility and any lingering pain.

[Physical Examination Conducted]

Physician: Everything looks good. Your neck and back have a full range of movement, and there's no tenderness or signs of lasting damage. Your muscles and spine seem to be in good condition.

Patient: That's a relief!

Physician: Yes, your recovery so far has been quite positive. Given your progress, I'd expect you to make a full recovery within six months of the accident. There are no signs of long-term damage or degeneration.

Patient: That's great to hear. So, I don't need to worry about this affecting me in the future?

Physician: That's right. I don't foresee any long-term impact on your work or daily life. If anything changes or you experience worsening symptoms, you can always come back for a follow-up. But at this point, you're on track for a full recovery.

Patient: Thank you, doctor. I appreciate it.

Physician: You're very welcome, Ms. Jones. Take care, and don't hesitate to reach out if you need anything.`;

  const handleUseSample = () => {
    setTranscript(sampleTranscript);
    setPatientName("Ms. Jones");
    setMetadata("Car accident case - September 1st");
  };

  const handleProcessTranscript = () => {
    const metadataObj = metadata.trim() ? { notes: metadata } : undefined;
    onProcessTranscript(patientName.trim() || undefined, metadataObj);
  };

  return (
    <Card className="shadow-medical-md border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-medical-primary">
          <FileText className="h-5 w-5" />
          Medical Transcript Input
        </CardTitle>
        <CardDescription>
          Enter or paste the physician-patient conversation transcript for AI analysis
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex gap-2 mb-4">
          <Button
            variant="outline"
            onClick={handleUseSample}
            className="border-medical-accent text-medical-accent hover:bg-medical-accent-light"
          >
            Use Sample Transcript
          </Button>
          
          <Button
            variant="outline"
            onClick={() => setIsRecording(!isRecording)}
            className={`border-medical-accent ${
              isRecording 
                ? 'bg-medical-accent text-white' 
                : 'text-medical-accent hover:bg-medical-accent-light'
            }`}
          >
            {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {isRecording ? 'Stop Recording' : 'Start Recording'}
          </Button>
          
          <Button 
            variant="outline"
            className="border-medical-accent text-medical-accent hover:bg-medical-accent-light"
          >
            <Upload className="h-4 w-4" />
            Upload File
          </Button>
        </div>

        {/* Patient Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-medical-primary mb-2 flex items-center gap-2">
              <User className="h-4 w-4" />
              Patient Name (Optional)
            </label>
            <Input
              placeholder="Enter patient name..."
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="border-medical-accent/30 focus:border-medical-accent"
            />
          </div>
          
          <div>
            <label className="text-sm font-medium text-medical-primary mb-2 flex items-center gap-2">
              <Info className="h-4 w-4" />
              Additional Notes (Optional)
            </label>
            <Input
              placeholder="Enter additional metadata..."
              value={metadata}
              onChange={(e) => setMetadata(e.target.value)}
              className="border-medical-accent/30 focus:border-medical-accent"
            />
          </div>
        </div>
        
        <Textarea
          placeholder="Paste your physician-patient conversation transcript here..."
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          className="min-h-[300px] border-medical-accent/30 focus:border-medical-accent resize-none"
        />
        
        <div className="flex justify-end">
          <Button
            onClick={handleProcessTranscript}
            disabled={!transcript.trim() || isProcessing}
            className="bg-medical-accent hover:bg-medical-accent/90 text-black font-medium px-8"
          >
            {isProcessing ? 'Processing...' : 'Analyze Transcript'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};