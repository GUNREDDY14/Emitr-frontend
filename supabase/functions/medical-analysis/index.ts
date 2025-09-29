import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { transcript, analysisType } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    let systemPrompt = "";
    let userPrompt = "";

    switch (analysisType) {
      case 'medical_summary':
        systemPrompt = `You are a medical AI assistant specializing in extracting structured information from physician-patient conversations. 
        Extract key medical details and return them in a specific JSON format.
        Focus on: patient information, symptoms, diagnosis, treatment, current status, and prognosis.
        Be precise and clinical in your analysis.`;
        
        userPrompt = `Analyze this medical transcript and extract structured information:

${transcript}

Return a JSON object with this exact structure:
{
  "patient_name": "string",
  "symptoms": ["array", "of", "symptoms"],
  "diagnosis": "string",
  "treatment": ["array", "of", "treatments"],
  "current_status": "string",
  "prognosis": "string"
}`;
        break;

      case 'sentiment_analysis':
        systemPrompt = `You are a medical AI assistant specializing in analyzing patient sentiment and communication intent in healthcare settings.
        Analyze the patient's emotional state and communication goals.
        Consider medical context and healthcare-specific sentiment patterns.`;
        
        userPrompt = `Analyze the patient sentiment and intent in this medical conversation:

${transcript}

Return a JSON object with this exact structure:
{
  "sentiment": "Anxious|Neutral|Reassured",
  "intent": "string describing patient's main communication goal",
  "confidence": number (0-100)
}`;
        break;

      case 'soap_notes':
        systemPrompt = `You are a medical AI assistant specializing in generating SOAP notes from physician-patient conversations.
        SOAP format: Subjective (patient's account), Objective (clinical findings), Assessment (diagnosis/evaluation), Plan (treatment plan).
        Structure the information clearly and professionally according to medical documentation standards.`;
        
        userPrompt = `Convert this medical transcript into a structured SOAP note:

${transcript}

Return a JSON object with this exact structure:
{
  "subjective": {
    "chief_complaint": "string",
    "history_of_present_illness": "string"
  },
  "objective": {
    "physical_exam": "string",
    "observations": "string"
  },
  "assessment": {
    "diagnosis": "string",
    "severity": "string"
  },
  "plan": {
    "treatment": "string",
    "follow_up": "string"
  }
}`;
        break;

      default:
        throw new Error('Invalid analysis type');
    }

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limits exceeded, please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'Payment required, please add funds to your Lovable AI workspace.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      return new Response(JSON.stringify({ error: 'AI gateway error' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const data = await response.json();
    const result = JSON.parse(data.choices[0].message.content);

    return new Response(JSON.stringify({ result }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Medical analysis error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});