import { useEffect, useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import axios from "axios";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Typography,
} from "@mui/material";
import { ArrowBack, Female, Male, Transgender } from "@mui/icons-material";
import { Gender, type Diagnosis, type NewEntry, type Patient } from "../types";
import patientService from "../services/patients";
import EntryDetails from "./EntryDetails";
import AddEntryForm from "./AddEntryForm";

interface Props {
  diagnoses: Diagnosis[];
}

const assertNever = (value: never): never => {
  throw new Error(`Unhandled value: ${JSON.stringify(value)}`);
};

const renderGenderIcon = (gender: Gender) => {
  switch (gender) {
    case Gender.Male:
      return <Male fontSize="small" />;
    case Gender.Female:
      return <Female fontSize="small" />;
    case Gender.Other:
      return <Transgender fontSize="small" />;
    default:
      return assertNever(gender);
  }
};

const formatEntryError = (err: unknown): string => {
  if (!axios.isAxiosError(err)) {
    return "Unknown error while adding entry";
  }

  const data = err.response?.data;
  if (typeof data === "string") {
    return data.replace("Something went wrong. Error: ", "");
  }

  if (data && typeof data === "object" && "error" in data) {
    const errField = (data as { error: unknown }).error;
    if (typeof errField === "string") {
      return errField;
    }
    if (Array.isArray(errField)) {
      const messages = errField
        .map((item) => {
          if (item && typeof item === "object" && "message" in item) {
            const path =
              "path" in item && Array.isArray(item.path)
                ? `${item.path.join(".")}: `
                : "";
            return `${path}${String(item.message)}`;
          }
          return "";
        })
        .filter(Boolean);

      if (messages.length > 0) {
        return messages.join(" | ");
      }
    }
  }

  return err.message || "Failed to add entry";
};

const PatientDetailPage = ({ diagnoses }: Props) => {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [entryError, setEntryError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!id) {
      setError("Patient ID is missing");
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    patientService
      .getById(id)
      .then((data) => {
        if (active) {
          setPatient(data);
        }
      })
      .catch((err: unknown) => {
        if (!active) {
          return;
        }
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          setError("Patient not found");
        } else {
          setError("Failed to fetch patient details");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleAddEntry = async (values: NewEntry): Promise<boolean> => {
    if (!patient) {
      return false;
    }

    try {
      setEntryError(null);
      const createdEntry = await patientService.addEntry(patient.id, values);
      setPatient((prev) =>
        prev ? { ...prev, entries: prev.entries.concat(createdEntry) } : prev,
      );
      return true;
    } catch (e: unknown) {
      setEntryError(formatEntryError(e));
      return false;
    }
  };

  const getDiagnosisName = (code: string): string => {
    return diagnoses.find((d) => d.code === code)?.name ?? "";
  };

  if (loading) {
    return (
      <Box sx={{ mt: 2 }}>
        <Typography variant="body1">Loading patient...</Typography>
      </Box>
    );
  }

  if (error || !patient) {
    return (
      <Box sx={{ mt: 2 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error ?? "Patient not found"}
        </Alert>
        <Button
          component={RouterLink}
          to="/"
          startIcon={<ArrowBack />}
          variant="outlined"
        >
          Back to patients
        </Button>
      </Box>
    );
  }

  const entries = patient.entries ?? [];

  return (
    <Box sx={{ mt: 2 }}>
      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
            <Typography variant="h5" component="h2">
              {patient.name}
            </Typography>
            {renderGenderIcon(patient.gender)}
          </Stack>

          <Stack spacing={0.5}>
            {patient.ssn && (
              <Typography variant="body2" color="text.secondary">
                SSN: {patient.ssn}
              </Typography>
            )}
            <Typography variant="body2" color="text.secondary">
              Occupation: {patient.occupation}
            </Typography>
            {patient.dateOfBirth && (
              <Typography variant="body2" color="text.secondary">
                Date of birth: {patient.dateOfBirth}
              </Typography>
            )}
          </Stack>
        </CardContent>
      </Card>

      {entryError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {entryError}
        </Alert>
      )}

      {formOpen ? (
        <AddEntryForm
          diagnoses={diagnoses}
          onSubmit={handleAddEntry}
          onCancel={() => {
            setEntryError(null);
            setFormOpen(false);
          }}
        />
      ) : (
        <Button
          variant="contained"
          sx={{ mb: 3 }}
          onClick={() => {
            setEntryError(null);
            setFormOpen(true);
          }}
        >
          Add New Entry
        </Button>
      )}

      <Typography variant="h6" component="h3" sx={{ mb: 1.5 }}>
        Entries
      </Typography>

      {entries.length === 0 ? (
        <Alert severity="info" sx={{ mb: 2 }}>
          No entries
        </Alert>
      ) : (
        <Stack spacing={2}>
          {entries.map((entry) => (
            <Card key={entry.id} variant="outlined">
              <CardContent>
                <Typography variant="subtitle1" fontWeight="bold">
                  {entry.date}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ fontStyle: "italic", mt: 0.5 }}
                >
                  {entry.description}
                </Typography>

                <EntryDetails entry={entry} />

                {entry.diagnosisCodes && entry.diagnosisCodes.length > 0 && (
                  <Box component="ul" sx={{ mt: 1.5, mb: 0.5, pl: 2.5 }}>
                    {entry.diagnosisCodes.map((code) => (
                      <Typography component="li" variant="body2" key={code}>
                        {code} {getDiagnosisName(code)}
                      </Typography>
                    ))}
                  </Box>
                )}

                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  sx={{ mt: 1 }}
                >
                  Diagnose by {entry.specialist}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      <Box sx={{ mt: 3 }}>
        <Button
          component={RouterLink}
          to="/"
          startIcon={<ArrowBack />}
          variant="contained"
        >
          Back to list
        </Button>
      </Box>
    </Box>
  );
};

export default PatientDetailPage;
