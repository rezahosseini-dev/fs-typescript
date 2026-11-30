import { useState, type FormEvent } from "react";
import {
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  Stack,
  TextField,
  Typography,
  type SelectChangeEvent,
} from "@mui/material";
import {
  HealthCheckRating,
  type Diagnosis,
  type Entry,
  type NewEntry,
} from "../types";

type EntryType = Entry["type"];

interface Props {
  diagnoses: Diagnosis[];
  onSubmit: (values: NewEntry) => Promise<boolean> | boolean;
  onCancel: () => void;
}

const HEALTH_CHECK_RATINGS: { value: HealthCheckRating; label: string }[] = [
  { value: HealthCheckRating.Healthy, label: "0 - Healthy" },
  { value: HealthCheckRating.LowRisk, label: "1 - LowRisk" },
  { value: HealthCheckRating.HighRisk, label: "2 - HighRisk" },
  { value: HealthCheckRating.CriticalRisk, label: "3 - CriticalRisk" },
];

const MENU_PROPS = {
  PaperProps: {
    style: {
      maxHeight: 280,
    },
  },
};

const AddEntryForm = ({ diagnoses, onSubmit, onCancel }: Props) => {
  const [entryType, setEntryType] = useState<EntryType>("HealthCheck");
  const [description, setDescription] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [specialist, setSpecialist] = useState<string>("");
  const [diagnosisCodes, setDiagnosisCodes] = useState<string[]>([]);
  const [codesOpen, setCodesOpen] = useState<boolean>(false);

  // HealthCheck fields
  const [healthCheckRating, setHealthCheckRating] = useState<HealthCheckRating>(
    HealthCheckRating.Healthy,
  );

  // Hospital fields
  const [dischargeDate, setDischargeDate] = useState<string>("");
  const [dischargeCriteria, setDischargeCriteria] = useState<string>("");

  // OccupationalHealthcare fields
  const [employerName, setEmployerName] = useState<string>("");
  const [sickLeaveStart, setSickLeaveStart] = useState<string>("");
  const [sickLeaveEnd, setSickLeaveEnd] = useState<string>("");

  const resetTypeSpecificFields = () => {
    setHealthCheckRating(HealthCheckRating.Healthy);
    setDischargeDate("");
    setDischargeCriteria("");
    setEmployerName("");
    setSickLeaveStart("");
    setSickLeaveEnd("");
  };

  const resetForm = () => {
    setDescription("");
    setDate("");
    setSpecialist("");
    setDiagnosisCodes([]);
    setCodesOpen(false);
    resetTypeSpecificFields();
  };

  const handleTypeChange = (event: SelectChangeEvent<EntryType>) => {
    setEntryType(event.target.value as EntryType);
    resetTypeSpecificFields();
  };

  const handleRatingChange = (event: SelectChangeEvent<number>) => {
    setHealthCheckRating(Number(event.target.value) as HealthCheckRating);
  };

  const handleDiagnosisChange = (event: SelectChangeEvent<string[]>) => {
    const {
      target: { value },
    } = event;
    setDiagnosisCodes(typeof value === "string" ? value.split(",") : value);
    setCodesOpen(false);
  };

  const handleDeleteDiagnosis = (codeToDelete: string) => {
    setDiagnosisCodes((prev) => prev.filter((code) => code !== codeToDelete));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const baseFields = {
      description,
      date,
      specialist,
      ...(diagnosisCodes.length > 0 ? { diagnosisCodes } : {}),
    };

    let newEntry: NewEntry;

    if (entryType === "HealthCheck") {
      newEntry = {
        ...baseFields,
        type: "HealthCheck",
        healthCheckRating,
      };
    } else if (entryType === "Hospital") {
      newEntry = {
        ...baseFields,
        type: "Hospital",
        discharge: {
          date: dischargeDate,
          criteria: dischargeCriteria,
        },
      };
    } else {
      const hasSickLeave =
        sickLeaveStart.trim() !== "" || sickLeaveEnd.trim() !== "";
      newEntry = {
        ...baseFields,
        type: "OccupationalHealthcare",
        employerName,
        ...(hasSickLeave
          ? {
              sickLeave: {
                startDate: sickLeaveStart,
                endDate: sickLeaveEnd,
              },
            }
          : {}),
      };
    }

    const isSuccess = await onSubmit(newEntry);
    if (isSuccess) {
      resetForm();
    }
  };

  const handleCancel = () => {
    resetForm();
    onCancel();
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        p: 2,
        mb: 3,
        border: "1px dashed",
        borderColor: "divider",
        borderRadius: 1,
      }}
    >
      <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
        New {entryType} entry
      </Typography>

      <Stack spacing={2}>
        <FormControl fullWidth size="small">
          <InputLabel id="entry-type-label">Entry type</InputLabel>
          <Select
            labelId="entry-type-label"
            label="Entry type"
            value={entryType}
            onChange={handleTypeChange}
          >
            <MenuItem value="HealthCheck">HealthCheck</MenuItem>
            <MenuItem value="Hospital">Hospital</MenuItem>
            <MenuItem value="OccupationalHealthcare">
              OccupationalHealthcare
            </MenuItem>
          </Select>
        </FormControl>

        <TextField
          label="Description"
          fullWidth
          size="small"
          value={description}
          onChange={({ target }) => setDescription(target.value)}
        />

        <TextField
          label="Date"
          type="date"
          fullWidth
          size="small"
          InputLabelProps={{ shrink: true }}
          value={date}
          onChange={({ target }) => setDate(target.value)}
        />

        <TextField
          label="Specialist"
          fullWidth
          size="small"
          value={specialist}
          onChange={({ target }) => setSpecialist(target.value)}
        />

        {entryType === "HealthCheck" && (
          <FormControl fullWidth size="small">
            <InputLabel id="health-check-rating-label">
              Health check rating
            </InputLabel>
            <Select
              labelId="health-check-rating-label"
              label="Health check rating"
              value={healthCheckRating}
              onChange={handleRatingChange}
            >
              {HEALTH_CHECK_RATINGS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {entryType === "Hospital" && (
          <>
            <TextField
              label="Discharge date"
              type="date"
              fullWidth
              size="small"
              InputLabelProps={{ shrink: true }}
              value={dischargeDate}
              onChange={({ target }) => setDischargeDate(target.value)}
            />
            <TextField
              label="Discharge criteria"
              fullWidth
              size="small"
              value={dischargeCriteria}
              onChange={({ target }) => setDischargeCriteria(target.value)}
            />
          </>
        )}

        {entryType === "OccupationalHealthcare" && (
          <>
            <TextField
              label="Employer name"
              fullWidth
              size="small"
              value={employerName}
              onChange={({ target }) => setEmployerName(target.value)}
            />
            <TextField
              label="Sick leave start date"
              type="date"
              fullWidth
              size="small"
              InputLabelProps={{ shrink: true }}
              value={sickLeaveStart}
              onChange={({ target }) => setSickLeaveStart(target.value)}
            />
            <TextField
              label="Sick leave end date"
              type="date"
              fullWidth
              size="small"
              InputLabelProps={{ shrink: true }}
              value={sickLeaveEnd}
              onChange={({ target }) => setSickLeaveEnd(target.value)}
            />
          </>
        )}

        <FormControl fullWidth size="small">
          <InputLabel id="diagnosis-codes-label">Diagnosis codes</InputLabel>
          <Select
            labelId="diagnosis-codes-label"
            multiple
            open={codesOpen}
            onOpen={() => setCodesOpen(true)}
            onClose={() => setCodesOpen(false)}
            value={diagnosisCodes}
            onChange={handleDiagnosisChange}
            input={<OutlinedInput label="Diagnosis codes" />}
            MenuProps={MENU_PROPS}
            renderValue={(selected) => (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                {selected.map((code) => (
                  <Chip
                    key={code}
                    label={code}
                    size="small"
                    onMouseDown={(event) => event.stopPropagation()}
                    onDelete={() => handleDeleteDiagnosis(code)}
                  />
                ))}
              </Box>
            )}
          >
            {diagnoses.map((diagnosis) => (
              <MenuItem key={diagnosis.code} value={diagnosis.code}>
                {diagnosis.code} — {diagnosis.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Stack direction="row" justifyContent="space-between" spacing={1}>
          <Button
            type="button"
            variant="outlined"
            color="secondary"
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button type="submit" variant="contained">
            Add
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
};

export default AddEntryForm;
