import { FileText, Brain, Activity } from "lucide-react";
import logo from "@/assets/logo.webp";

export const PhysicianHeader = () => {
  return (
    <header className="border-b border-border bg-gradient-subtle shadow-medical-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img 
              src={logo} 
              alt="Physician Notetaker" 
              className="h-10 w-10 object-contain"
            />
            <div>
              <h1 className="text-2xl font-bold text-medical-primary">
                Physician Notetaker
              </h1>
              <p className="text-sm text-muted-foreground">
                AI-Powered Medical Transcription & Analysis
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-medical-primary">
              <FileText className="h-5 w-5" />
              <span className="text-sm font-medium">Transcription</span>
            </div>
            <div className="flex items-center gap-2 text-medical-primary">
              <Brain className="h-5 w-5" />
              <span className="text-sm font-medium">NLP Analysis</span>
            </div>
            <div className="flex items-center gap-2 text-medical-primary">
              <Activity className="h-5 w-5" />
              <span className="text-sm font-medium">SOAP Notes</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};