import { useState } from "react";
import { Mail, User, CheckCircle, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { validateLeadForm, ValidationError } from "@/lib/validation";
import { useLeadStore } from "@/lib/lead-store";

// Custom hook for form logic
const useForm = (initialState: {
  name: string;
  email: string;
  industry: string;
}) => {
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: string, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validate = () => {
    const validationErrors = validateLeadForm(values);
    const errorMap = validationErrors.reduce((acc, err) => {
      acc[err.field] = err.message;
      return acc;
    }, {} as Record<string, string>);

    setErrors(errorMap);
    return Object.keys(errorMap).length === 0;
  };

  return { values, errors, handleChange, validate, setErrors };
};

// API service abstraction
const submitLeadData = async (data: {
  name: string;
  email: string;
  industry: string;
}) => {
  const response = await fetch(
    "https://ytyopyznqpnylebzibby.supabase.co/functions/v1/clever-task",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization:
          "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0eW9weXpucXBueWxlYnppYmJ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ1NTI3NTUsImV4cCI6MjA3MDEyODc1NX0.nr9WV_ybqZ6PpWT6GjAQm0Bsdr-Q5IejEhToV34VY4E",
      },
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to submit lead");
  }
  return response.json();
};

// UI Components
const FormCard = ({ children }: { children: React.ReactNode }) => (
  <div className="w-full max-w-md mx-auto">
    <div className="bg-gradient-card p-8 rounded-2xl shadow-card border border-border backdrop-blur-sm animate-slide-up">
      {children}
    </div>
  </div>
);

const FormHeader = ({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}) => (
  <div className="text-center mb-8">
    <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-glow">
      <Icon className="w-8 h-8 text-primary-foreground" />
    </div>
    <h2 className="text-2xl font-bold text-foreground mb-2">{title}</h2>
    <p className="text-muted-foreground">{description}</p>
  </div>
);

const TextInput = ({
  icon: Icon,
  value,
  onChange,
  error,
  placeholder,
  type = "text",
}: {
  icon: React.ComponentType<{ className?: string }>;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder: string;
  type?: string;
}) => (
  <div className="space-y-2">
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
      <Input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`pl-10 h-12 bg-input border-border text-foreground placeholder:text-muted-foreground transition-smooth ${
          error ? "border-destructive" : "focus:border-accent focus:shadow-glow"
        }`}
      />
    </div>
    {error && (
      <p className="text-destructive text-sm animate-fade-in">{error}</p>
    )}
  </div>
);

const IndustryDropdown = ({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) => (
  <div className="space-y-2">
    <div className="relative">
      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground z-10" />
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          className={`pl-10 h-12 bg-input border-border text-foreground transition-smooth ${
            error
              ? "border-destructive"
              : "focus:border-accent focus:shadow-glow"
          }`}
        >
          <SelectValue placeholder="Select your industry" />
        </SelectTrigger>
        <SelectContent>
          {[
            "Technology",
            "Healthcare",
            "Finance",
            "Education",
            "Retail & E-commerce",
            "Manufacturing",
            "Consulting",
            "Other",
          ].map((industry) => (
            <SelectItem
              key={industry
                .toLowerCase()
                .replace(/ & /g, "-")
                .replace(/\s+/g, "-")}
              value={industry
                .toLowerCase()
                .replace(/ & /g, "-")
                .replace(/\s+/g, "-")}
            >
              {industry}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
    {error && (
      <p className="text-destructive text-sm animate-fade-in">{error}</p>
    )}
  </div>
);

const SubmitButton = ({ isLoading }: { isLoading: boolean }) => (
  <Button
    type="submit"
    disabled={isLoading}
    className="w-full h-12 bg-gradient-primary text-primary-foreground font-semibold rounded-lg shadow-glow hover:shadow-[0_0_60px_hsl(210_100%_60%/0.3)] transition-smooth transform hover:scale-[1.02]"
  >
    {isLoading ? (
      <span className="flex items-center">
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
        Processing...
      </span>
    ) : (
      <>
        <CheckCircle className="w-5 h-5 mr-2" />
        Get Early Access
      </>
    )}
  </Button>
);

const FormFooter = () => (
  <p className="text-xs text-muted-foreground text-center mt-6">
    By submitting, you agree to receive updates. Unsubscribe anytime.
  </p>
);

const SuccessView = ({
  leadCount,
  onReset,
}: {
  leadCount: number;
  onReset: () => void;
}) => (
  <FormCard>
    <div className="text-center">
      <div className="relative mb-6">
        <div className="w-20 h-20 bg-gradient-primary rounded-full flex items-center justify-center mx-auto shadow-glow animate-glow">
          <CheckCircle className="w-10 h-10 text-primary-foreground" />
        </div>
      </div>

      <h2 className="text-3xl font-bold text-foreground mb-3">
        Welcome aboard! 🎉
      </h2>
      <p className="text-muted-foreground mb-2">
        Thanks for joining! We'll be in touch soon with updates.
      </p>
      <p className="text-sm text-accent mb-8">
        You're #{leadCount} in this session
      </p>

      <div className="space-y-4">
        <div className="p-4 bg-accent/10 rounded-lg border border-accent/20">
          <p className="text-sm text-foreground">
            💡 <strong>What's next?</strong>
            <br />
            We'll send you exclusive updates, early access, and
            behind-the-scenes content.
          </p>
        </div>

        <Button
          onClick={onReset}
          variant="outline"
          className="w-full border-border hover:bg-accent/10 transition-smooth group"
        >
          Submit Another Lead
          <User className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>

      <div className="mt-6 pt-6 border-t border-border">
        <p className="text-xs text-muted-foreground">
          Follow our journey on social media for real-time updates
        </p>
      </div>
    </div>
  </FormCard>
);

// Main Component
export const LeadCaptureForm = () => {
  const { values, errors, handleChange, validate } = useForm({
    name: "",
    email: "",
    industry: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { leads, addLead } = useLeadStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await submitLeadData(values);
      await addLead({
        ...values,
        submitted_at: new Date().toISOString(),
      });
      setIsSuccess(true);
    } catch (error) {
      console.error("Submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <SuccessView
        leadCount={leads.length}
        onReset={() => setIsSuccess(false)}
      />
    );
  }

  return (
    <FormCard>
      <FormHeader
        title="Join Our Community"
        description="Be the first to know when we launch"
        icon={Mail}
      />
      <form onSubmit={handleSubmit} className="space-y-6">
        <TextInput
          icon={User}
          value={values.name}
          onChange={(value) => handleChange("name", value)}
          error={errors.name}
          placeholder="Your name"
        />
        <TextInput
          icon={Mail}
          value={values.email}
          onChange={(value) => handleChange("email", value)}
          error={errors.email}
          placeholder="your@email.com"
          type="email"
        />
        <IndustryDropdown
          value={values.industry}
          onChange={(value) => handleChange("industry", value)}
          error={errors.industry}
        />
        <SubmitButton isLoading={isSubmitting} />
      </form>
      <FormFooter />
    </FormCard>
  );
};
