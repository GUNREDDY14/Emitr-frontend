import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, 
  Activity, 
  FileText, 
  User, 
  Stethoscope, 
  Calendar, 
  AlertCircle,
  CheckCircle,
  TrendingUp
} from "lucide-react";

interface AnalysisResult {
  medicalSummary?: {
    patient_name: string;
    symptoms: string[];
    diagnosis: string;
    treatment: string[];
    current_status: string;
    prognosis: string;
  };
  sentimentAnalysis?: {
    sentiment: string;
    intent: string;
    confidence: number;
  };
  soapNote?: {
    subjective: {
      chief_complaint: string;
      history_of_present_illness: string;
    };
    objective: {
      physical_exam: string;
      observations: string;
    };
    assessment: {
      diagnosis: string;
      severity: string;
    };
    plan: {
      treatment: string;
      follow_up: string;
    };
  };
}

interface ResultsDisplayProps {
  results: AnalysisResult | null;
  isLoading: boolean;
}

export const ResultsDisplay = ({ results, isLoading }: ResultsDisplayProps) => {
  if (isLoading) {
    return (
      <Card className="shadow-medical-md border-border/50">
        <CardContent className="p-8">
          <div className="flex items-center justify-center space-x-2">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-medical-accent border-t-transparent"></div>
            <span className="text-medical-primary">Processing medical transcript...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!results) {
    return (
      <Card className="shadow-medical-md border-border/50 border-dashed">
        <CardContent className="p-8">
          <div className="text-center text-muted-foreground">
            <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Analysis results will appear here after processing the transcript</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment?.toLowerCase()) {
      case 'anxious': return <AlertCircle className="h-4 w-4" />;
      case 'reassured': return <CheckCircle className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment?.toLowerCase()) {
      case 'anxious': return 'bg-status-warning/10 text-status-warning border-status-warning/30';
      case 'reassured': return 'bg-status-success/10 text-status-success border-status-success/30';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="summary" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-medical-surface-elevated border border-border/50">
          <TabsTrigger value="summary" className="data-[state=active]:bg-medical-accent data-[state=active]:text-black">
            <FileText className="h-4 w-4 mr-2" />
            Medical Summary
          </TabsTrigger>
          <TabsTrigger value="sentiment" className="data-[state=active]:bg-medical-accent data-[state=active]:text-black">
            <Brain className="h-4 w-4 mr-2" />
            Sentiment Analysis
          </TabsTrigger>
          <TabsTrigger value="soap" className="data-[state=active]:bg-medical-accent data-[state=active]:text-black">
            <Activity className="h-4 w-4 mr-2" />
            SOAP Notes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="space-y-4">
          <Card className="shadow-medical-md border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-medical-primary">
                <User className="h-5 w-5" />
                Extracted Medical Information
              </CardTitle>
              <CardDescription>
                Key medical details extracted from the conversation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {results.medicalSummary && (
                <>
                  <div>
                    <h4 className="font-semibold text-medical-primary mb-2">Patient Information</h4>
                    <p className="text-foreground">{results.medicalSummary.patient_name}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-medical-primary mb-2">Symptoms</h4>
                    <div className="flex flex-wrap gap-2">
                      {results.medicalSummary.symptoms.map((symptom, index) => (
                        <Badge key={index} variant="secondary" className="bg-medical-accent-light text-medical-primary">
                          {symptom}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-medical-primary mb-2">Diagnosis</h4>
                    <p className="text-foreground">{results.medicalSummary.diagnosis}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-medical-primary mb-2">Treatment</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {results.medicalSummary.treatment.map((treatment, index) => (
                        <li key={index} className="text-foreground">{treatment}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-medical-primary mb-2">Current Status</h4>
                    <p className="text-foreground">{results.medicalSummary.current_status}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-medical-primary mb-2">Prognosis</h4>
                    <p className="text-foreground">{results.medicalSummary.prognosis}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sentiment" className="space-y-4">
          <Card className="shadow-medical-md border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-medical-primary">
                <Brain className="h-5 w-5" />
                Patient Sentiment & Intent Analysis
              </CardTitle>
              <CardDescription>
                AI-powered analysis of patient emotional state and communication intent
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {results.sentimentAnalysis && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-semibold text-medical-primary mb-3">Sentiment</h4>
                      <Badge className={`${getSentimentColor(results.sentimentAnalysis.sentiment)} flex items-center gap-2 w-fit`}>
                        {getSentimentIcon(results.sentimentAnalysis.sentiment)}
                        {results.sentimentAnalysis.sentiment}
                      </Badge>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold text-medical-primary mb-3">Intent</h4>
                      <Badge variant="outline" className="border-medical-accent text-medical-primary">
                        {results.sentimentAnalysis.intent}
                      </Badge>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-medical-primary mb-2">Confidence Score</h4>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-medical-accent h-2 rounded-full transition-all duration-300"
                        style={{ width: `${results.sentimentAnalysis.confidence}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {results.sentimentAnalysis.confidence}% confidence
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="soap" className="space-y-4">
          <Card className="shadow-medical-md border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-medical-primary">
                <Stethoscope className="h-5 w-5" />
                SOAP Note Generation
              </CardTitle>
              <CardDescription>
                Structured clinical documentation format (Subjective, Objective, Assessment, Plan)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {results.soapNote && (
                <>
                  <div>
                    <h4 className="font-semibold text-medical-primary mb-3 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Subjective
                    </h4>
                    <div className="bg-medical-surface-elevated p-4 rounded-lg border border-border/30 space-y-2">
                      <div>
                        <span className="font-medium text-medical-primary">Chief Complaint:</span>
                        <p className="text-foreground">{results.soapNote.subjective.chief_complaint}</p>
                      </div>
                      <div>
                        <span className="font-medium text-medical-primary">History of Present Illness:</span>
                        <p className="text-foreground">{results.soapNote.subjective.history_of_present_illness}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-medical-primary mb-3 flex items-center gap-2">
                      <Activity className="h-4 w-4" />
                      Objective
                    </h4>
                    <div className="bg-medical-surface-elevated p-4 rounded-lg border border-border/30 space-y-2">
                      <div>
                        <span className="font-medium text-medical-primary">Physical Exam:</span>
                        <p className="text-foreground">{results.soapNote.objective.physical_exam}</p>
                      </div>
                      <div>
                        <span className="font-medium text-medical-primary">Observations:</span>
                        <p className="text-foreground">{results.soapNote.objective.observations}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-medical-primary mb-3 flex items-center gap-2">
                      <Stethoscope className="h-4 w-4" />
                      Assessment
                    </h4>
                    <div className="bg-medical-surface-elevated p-4 rounded-lg border border-border/30 space-y-2">
                      <div>
                        <span className="font-medium text-medical-primary">Diagnosis:</span>
                        <p className="text-foreground">{results.soapNote.assessment.diagnosis}</p>
                      </div>
                      <div>
                        <span className="font-medium text-medical-primary">Severity:</span>
                        <p className="text-foreground">{results.soapNote.assessment.severity}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-medical-primary mb-3 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Plan
                    </h4>
                    <div className="bg-medical-surface-elevated p-4 rounded-lg border border-border/30 space-y-2">
                      <div>
                        <span className="font-medium text-medical-primary">Treatment:</span>
                        <p className="text-foreground">{results.soapNote.plan.treatment}</p>
                      </div>
                      <div>
                        <span className="font-medium text-medical-primary">Follow-up:</span>
                        <p className="text-foreground">{results.soapNote.plan.follow_up}</p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};