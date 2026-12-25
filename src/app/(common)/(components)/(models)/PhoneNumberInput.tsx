import { useState } from "react";
import { Input } from "@/app/(common)/(components)/(models)/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/(common)/(components)/(models)/select";
import { Badge } from "@/app/(common)/(components)/(models)/badge";
import { Search } from "lucide-react";
import { FlagIcon } from "@/app/(common)/(components)/(models)/FlagIcon";

interface Country {
  code: string;
  name: string;
  dialCode: string;
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    example?: string;
  };
}

const countries: Country[] = [
  // 🌏 ASIA (Major)
  { 
    code: "IN", 
    name: "India", 
    dialCode: "+91",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[6-9][0-9]{9}$", 
      example: "9876543210" 
    }
  },
  { 
    code: "CN", 
    name: "China", 
    dialCode: "+86",
    validation: { 
      minLength: 11, 
      maxLength: 11, 
      pattern: "^[1][0-9]{10}$", 
      example: "13912345678" 
    }
  },
  { 
    code: "JP", 
    name: "Japan", 
    dialCode: "+81",
    validation: { 
      minLength: 10, 
      maxLength: 11, 
      pattern: "^[0-9]{10,11}$", 
      example: "9012345678" 
    }
  },
  { 
    code: "KR", 
    name: "South Korea", 
    dialCode: "+82",
    validation: { 
      minLength: 10, 
      maxLength: 11, 
      pattern: "^[0-9]{10,11}$", 
      example: "1012345678" 
    }
  },
  { 
    code: "SG", 
    name: "Singapore", 
    dialCode: "+65",
    validation: { 
      minLength: 8, 
      maxLength: 8, 
      pattern: "^[0-9]{8}$", 
      example: "81234567" 
    }
  },
  { 
    code: "MY", 
    name: "Malaysia", 
    dialCode: "+60",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "121234567" 
    }
  },
  { 
    code: "TH", 
    name: "Thailand", 
    dialCode: "+66",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "812345678" 
    }
  },
  { 
    code: "VN", 
    name: "Vietnam", 
    dialCode: "+84",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "901234567" 
    }
  },
  { 
    code: "ID", 
    name: "Indonesia", 
    dialCode: "+62",
    validation: { 
      minLength: 10, 
      maxLength: 12, 
      pattern: "^[0-9]{10,12}$", 
      example: "81234567890" 
    }
  },
  { 
    code: "PH", 
    name: "Philippines", 
    dialCode: "+63",
    validation: { 
      minLength: 10, 
      maxLength: 11, 
      pattern: "^[0-9]{10,11}$", 
      example: "9123456789" 
    }
  },
  { 
    code: "PK", 
    name: "Pakistan", 
    dialCode: "+92",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[0-9]{10}$", 
      example: "3012345678" 
    }
  },
  { 
    code: "BD", 
    name: "Bangladesh", 
    dialCode: "+880",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[0-9]{10}$", 
      example: "1712345678" 
    }
  },
  { 
    code: "LK", 
    name: "Sri Lanka", 
    dialCode: "+94",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "712345678" 
    }
  },
  { 
    code: "NP", 
    name: "Nepal", 
    dialCode: "+977",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[0-9]{10}$", 
      example: "9812345678" 
    }
  },

  // 🌍 EUROPE (Major)
  { 
    code: "GB", 
    name: "United Kingdom", 
    dialCode: "+44",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[0-9]{10}$", 
      example: "7123456789" 
    }
  },
  { 
    code: "DE", 
    name: "Germany", 
    dialCode: "+49",
    validation: { 
      minLength: 10, 
      maxLength: 11, 
      pattern: "^[0-9]{10,11}$", 
      example: "15123456789" 
    }
  },
  { 
    code: "FR", 
    name: "France", 
    dialCode: "+33",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "612345678" 
    }
  },
  { 
    code: "IT", 
    name: "Italy", 
    dialCode: "+39",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[0-9]{10}$", 
      example: "3123456789" 
    }
  },
  { 
    code: "ES", 
    name: "Spain", 
    dialCode: "+34",
    validation: { 
      minLength: 9, 
      maxLength: 9, 
      pattern: "^[0-9]{9}$", 
      example: "612345678" 
    }
  },
  { 
    code: "NL", 
    name: "Netherlands", 
    dialCode: "+31",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "612345678" 
    }
  },
  { 
    code: "CH", 
    name: "Switzerland", 
    dialCode: "+41",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "781234567" 
    }
  },
  { 
    code: "SE", 
    name: "Sweden", 
    dialCode: "+46",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "701234567" 
    }
  },
  { 
    code: "NO", 
    name: "Norway", 
    dialCode: "+47",
    validation: { 
      minLength: 8, 
      maxLength: 8, 
      pattern: "^[0-9]{8}$", 
      example: "41234567" 
    }
  },
  { 
    code: "DK", 
    name: "Denmark", 
    dialCode: "+45",
    validation: { 
      minLength: 8, 
      maxLength: 8, 
      pattern: "^[0-9]{8}$", 
      example: "12345678" 
    }
  },
  { 
    code: "FI", 
    name: "Finland", 
    dialCode: "+358",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "401234567" 
    }
  },
  { 
    code: "PL", 
    name: "Poland", 
    dialCode: "+48",
    validation: { 
      minLength: 9, 
      maxLength: 9, 
      pattern: "^[0-9]{9}$", 
      example: "501234567" 
    }
  },
  { 
    code: "PT", 
    name: "Portugal", 
    dialCode: "+351",
    validation: { 
      minLength: 9, 
      maxLength: 9, 
      pattern: "^[0-9]{9}$", 
      example: "912345678" 
    }
  },
  { 
    code: "AT", 
    name: "Austria", 
    dialCode: "+43",
    validation: { 
      minLength: 10, 
      maxLength: 11, 
      pattern: "^[0-9]{10,11}$", 
      example: "6641234567" 
    }
  },
  { 
    code: "BE", 
    name: "Belgium", 
    dialCode: "+32",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "478123456" 
    }
  },
  { 
    code: "IE", 
    name: "Ireland", 
    dialCode: "+353",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "851234567" 
    }
  },
  { 
    code: "GR", 
    name: "Greece", 
    dialCode: "+30",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[0-9]{10}$", 
      example: "6912345678" 
    }
  },
  { 
    code: "TR", 
    name: "Turkey", 
    dialCode: "+90",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[5][0-9]{9}$", 
      example: "5012345678" 
    }
  },
  { 
    code: "RU", 
    name: "Russia", 
    dialCode: "+7",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[0-9]{10}$", 
      example: "9123456789" 
    }
  },
  { 
    code: "UA", 
    name: "Ukraine", 
    dialCode: "+380",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "501234567" 
    }
  },

  // 🌍 NORTH AMERICA
  { 
    code: "US", 
    name: "United States", 
    dialCode: "+1",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[2-9][0-9]{9}$", 
      example: "2345678900" 
    }
  },
  { 
    code: "CA", 
    name: "Canada", 
    dialCode: "+1",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[2-9][0-9]{9}$", 
      example: "2345678900" 
    }
  },
  { 
    code: "MX", 
    name: "Mexico", 
    dialCode: "+52",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[0-9]{10}$", 
      example: "5512345678" 
    }
  },

  // 🌎 SOUTH AMERICA
  { 
    code: "BR", 
    name: "Brazil", 
    dialCode: "+55",
    validation: { 
      minLength: 10, 
      maxLength: 11, 
      pattern: "^[0-9]{10,11}$", 
      example: "11912345678" 
    }
  },
  { 
    code: "AR", 
    name: "Argentina", 
    dialCode: "+54",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[0-9]{10}$", 
      example: "9112345678" 
    }
  },
  { 
    code: "CL", 
    name: "Chile", 
    dialCode: "+56",
    validation: { 
      minLength: 9, 
      maxLength: 9, 
      pattern: "^[0-9]{9}$", 
      example: "912345678" 
    }
  },
  { 
    code: "CO", 
    name: "Colombia", 
    dialCode: "+57",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[0-9]{10}$", 
      example: "3123456789" 
    }
  },
  { 
    code: "PE", 
    name: "Peru", 
    dialCode: "+51",
    validation: { 
      minLength: 9, 
      maxLength: 9, 
      pattern: "^[0-9]{9}$", 
      example: "912345678" 
    }
  },

  // 🌍 MIDDLE EAST
  { 
    code: "AE", 
    name: "United Arab Emirates", 
    dialCode: "+971",
    validation: { 
      minLength: 9, 
      maxLength: 9, 
      pattern: "^[5][0-9]{8}$", 
      example: "501234567" 
    }
  },
  { 
    code: "SA", 
    name: "Saudi Arabia", 
    dialCode: "+966",
    validation: { 
      minLength: 9, 
      maxLength: 9, 
      pattern: "^[5][0-9]{8}$", 
      example: "501234567" 
    }
  },
  { 
    code: "EG", 
    name: "Egypt", 
    dialCode: "+20",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[0-9]{10}$", 
      example: "1012345678" 
    }
  },
  { 
    code: "IL", 
    name: "Israel", 
    dialCode: "+972",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "501234567" 
    }
  },
  { 
    code: "KW", 
    name: "Kuwait", 
    dialCode: "+965",
    validation: { 
      minLength: 8, 
      maxLength: 8, 
      pattern: "^[0-9]{8}$", 
      example: "51234567" 
    }
  },
  { 
    code: "QA", 
    name: "Qatar", 
    dialCode: "+974",
    validation: { 
      minLength: 8, 
      maxLength: 8, 
      pattern: "^[0-9]{8}$", 
      example: "31234567" 
    }
  },
  { 
    code: "OM", 
    name: "Oman", 
    dialCode: "+968",
    validation: { 
      minLength: 8, 
      maxLength: 8, 
      pattern: "^[0-9]{8}$", 
      example: "91234567" 
    }
  },
  { 
    code: "BH", 
    name: "Bahrain", 
    dialCode: "+973",
    validation: { 
      minLength: 8, 
      maxLength: 8, 
      pattern: "^[0-9]{8}$", 
      example: "31234567" 
    }
  },

  // 🌍 AFRICA
  { 
    code: "ZA", 
    name: "South Africa", 
    dialCode: "+27",
    validation: { 
      minLength: 9, 
      maxLength: 9, 
      pattern: "^[0-9]{9}$", 
      example: "812345678" 
    }
  },
  { 
    code: "NG", 
    name: "Nigeria", 
    dialCode: "+234",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[0-9]{10}$", 
      example: "8012345678" 
    }
  },
  { 
    code: "KE", 
    name: "Kenya", 
    dialCode: "+254",
    validation: { 
      minLength: 10, 
      maxLength: 10, 
      pattern: "^[0-9]{10}$", 
      example: "712345678" 
    }
  },
  { 
    code: "GH", 
    name: "Ghana", 
    dialCode: "+233",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "501234567" 
    }
  },
  { 
    code: "MA", 
    name: "Morocco", 
    dialCode: "+212",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "612345678" 
    }
  },

  // 🌏 OCEANIA
  { 
    code: "AU", 
    name: "Australia", 
    dialCode: "+61",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "412345678" 
    }
  },
  { 
    code: "NZ", 
    name: "New Zealand", 
    dialCode: "+64",
    validation: { 
      minLength: 9, 
      maxLength: 10, 
      pattern: "^[0-9]{9,10}$", 
      example: "211234567" 
    }
  }
];

interface PhoneNumberInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  required?: boolean;
  defaultCountry?: string;
}

export function PhoneNumberInput({
  value,
  onChange,
  placeholder = "Enter phone number",
  disabled = false,
  className = "",
  required = false,
  defaultCountry = "IN",
}: PhoneNumberInputProps) {
  const [selectedCountry, setSelectedCountry] = useState<Country>(
    countries.find(c => c.code === defaultCountry) || countries[0]
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");
  const [isValid, setIsValid] = useState(true);

  const filteredCountries = countries.filter(country =>
    country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    country.dialCode.includes(searchTerm) ||
    country.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCountryChange = (countryCode: string) => {
    const country = countries.find(c => c.code === countryCode);
    if (country) {
      setSelectedCountry(country);
      onChange("");
      setError("");
      setIsValid(true);
    }
    setSearchTerm("");
  };

  const validatePhoneNumber = (phone: string): boolean => {
    const rules = selectedCountry.validation;
    if (!rules) return true;

    // Remove dial code if present
    let cleanNumber = phone;
    if (phone.startsWith(selectedCountry.dialCode)) {
      cleanNumber = phone.substring(selectedCountry.dialCode.length);
    }

    // Remove any non-numeric characters
    cleanNumber = cleanNumber.replace(/\D/g, '');

    // Check if empty
    if (cleanNumber.length === 0) {
      setError("");
      setIsValid(true);
      return true;
    }

    if (rules.minLength && cleanNumber.length < rules.minLength) {
      setError(`❌ ${selectedCountry.name} phone number must be at least ${rules.minLength} digits`);
      setIsValid(false);
      return false;
    }

    if (rules.maxLength && cleanNumber.length > rules.maxLength) {
      setError(`❌ ${selectedCountry.name} phone number must be at most ${rules.maxLength} digits`);
      setIsValid(false);
      return false;
    }

    if (rules.pattern && !new RegExp(rules.pattern).test(cleanNumber)) {
      setError(`❌ Invalid ${selectedCountry.name} phone number format (Example: ${rules.example})`);
      setIsValid(false);
      return false;
    }

    setError("");
    setIsValid(true);
    return true;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let phoneNumber = e.target.value;
    
    // Remove non-numeric characters except +
    phoneNumber = phoneNumber.replace(/[^0-9+]/g, '');

    // Auto-detect country from dial code
    if (phoneNumber.startsWith("+")) {
      const matchedCountry = countries
        .sort((a, b) => b.dialCode.length - a.dialCode.length)
        .find((country) => phoneNumber.startsWith(country.dialCode));

      if (matchedCountry && matchedCountry.code !== selectedCountry.code) {
        setSelectedCountry(matchedCountry);
        setError("");
        setIsValid(true);
      }
    }

    onChange(phoneNumber);
    validatePhoneNumber(phoneNumber);
  };

  const getValidationMessage = () => {
    const rules = selectedCountry.validation;
    if (!rules) return "Enter phone number";
    if (value && !isValid) return error;
    if (value && isValid && rules.example) {
      return `✅ Valid ${selectedCountry.name} number`;
    }
    return `Example: ${rules.example || 'Enter phone number'}`;
  };

  const rules = selectedCountry.validation || {};

  return (
    <div className="space-y-1 w-full">
      <div className={`max-xl:flex-wrap flex w-full !bg-background text-foreground ${className}`}>
        <Select 
          value={selectedCountry.code} 
          onValueChange={handleCountryChange}
        >
          <SelectTrigger className="w-[93px] rounded-r-none !h-9 !border !border-border !border-r-0 !bg-background text-foreground hover:bg-gray-50 dark:hover:bg-gray-700/50 focus:!border-primary focus:ring-1 focus:ring-primary">
            <SelectValue>
              <div className="flex items-center gap-1.5">
                <FlagIcon countryCode={selectedCountry.code} size={16} className="flex-shrink-0" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{selectedCountry.dialCode}</span>
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-[320px] w-[280px] p-0 border border-border shadow-lg">
            {/* Search Header */}
            <div className="sticky top-0 bg-background text-foreground p-3 border-b border-border z-10">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search countries..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 h-9 text-sm !bg-background border-border focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            {/* Countries List */}
            <div className="max-h-[240px] overflow-y-auto">
              {filteredCountries.length > 0 ? (
                filteredCountries.map((country) => (
                  <SelectItem
                    key={country.code}
                    value={country.code}
                    className="px-3 py-2.5 hover:bg-primary/10 focus:bg-primary/10 cursor-pointer"
                  >
                    <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <FlagIcon countryCode={country.code} size={20} className="flex-shrink-0" />
                        <span className="text-sm font-medium uppercase tracking-wide">
                          {country.code}
                        </span>
                      </div>
                      <Badge
                        variant="secondary"
                        className="text-xs font-semibold bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/60 ml-2 px-2 py-0.5"
                      >
                        {country.dialCode}
                      </Badge>
                    </div>
                  </SelectItem>
                ))
              ) : (
                <div className="p-6 text-center text-sm text-gray-500 dark:text-gray-400 font-medium">
                  No countries found matching "{searchTerm}"
                </div>
              )}
            </div>
          </SelectContent>
        </Select>

        <Input
          type="tel"
          value={value}
          onChange={handlePhoneChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          minLength={rules.minLength}
          maxLength={rules.maxLength}
          pattern={rules.pattern}
          title={rules.example || "Enter phone number"}
          className={`
            flex-1 
            rounded-l-none rounded-r-md 
            border border-border  
            !bg-background text-gray-900 dark:text-gray-100
            focus:border-primary 
            ${value ? '' : '!border-border focus:!border-primary'}
            focus:ring-1 focus:ring-primary
            px-3 py-2
            ${!isValid && value ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}
            ${isValid && value ? 'border-green-500 focus:border-green-500 focus:ring-green-500' : ''}
          `}
        />
      </div>
      
      {/* Validation Message */}
      {value && (
        <div className={`
          text-xs mt-1 transition-all duration-200
          ${!isValid ? 'text-red-500' : 'text-green-600 dark:text-green-400'}
        `}>
          {getValidationMessage()}
        </div>
      )}
      
      {/* Country Format Hint */}
      {!value && selectedCountry.validation?.example && (
        <div className="text-xs text-gray-400 mt-1">
          Format: {selectedCountry.validation.example}
        </div>
      )}

      {/* Error State for Required Field */}
      {required && !value && (
        <div className="text-xs text-red-500 mt-1">
          Phone number is required
        </div>
      )}
    </div>
  );
}