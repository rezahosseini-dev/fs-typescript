import { Box, Chip, Stack, Typography } from "@mui/material";
import {
  Favorite,
  HealthAndSafety,
  LocalHospital,
  Work,
} from "@mui/icons-material";
import { HealthCheckRating, type Entry } from "../types";

interface Props {
  entry: Entry;
}

const assertNever = (value: never): never => {
  throw new Error(`Unhandled entry type: ${JSON.stringify(value)}`);
};

const renderHealthCheckRating = (rating: HealthCheckRating) => {
  switch (rating) {
    case HealthCheckRating.Healthy:
      return (
        <Chip
          icon={<Favorite />}
          label="Healthy"
          color="success"
          size="small"
          sx={{ alignSelf: "flex-start" }}
        />
      );
    case HealthCheckRating.LowRisk:
      return (
        <Chip
          icon={<Favorite />}
          label="Low Risk"
          color="info"
          size="small"
          sx={{ alignSelf: "flex-start" }}
        />
      );
    case HealthCheckRating.HighRisk:
      return (
        <Chip
          icon={<Favorite />}
          label="High Risk"
          color="warning"
          size="small"
          sx={{ alignSelf: "flex-start" }}
        />
      );
    case HealthCheckRating.CriticalRisk:
      return (
        <Chip
          icon={<Favorite />}
          label="Critical Risk"
          color="error"
          size="small"
          sx={{ alignSelf: "flex-start" }}
        />
      );
    default:
      return assertNever(rating);
  }
};

const EntryDetails = ({ entry }: Props) => {
  switch (entry.type) {
    case "Hospital":
      return (
        <Stack spacing={0.5} sx={{ mt: 1 }}>
          <Chip
            icon={<LocalHospital />}
            label="Hospital"
            size="small"
            variant="outlined"
            sx={{ alignSelf: "flex-start" }}
          />
          <Typography variant="body2" color="text.secondary">
            Discharge: {entry.discharge.date} — {entry.discharge.criteria}
          </Typography>
        </Stack>
      );

    case "OccupationalHealthcare":
      return (
        <Stack spacing={0.5} sx={{ mt: 1 }}>
          <Chip
            icon={<Work />}
            label={`Occupational — ${entry.employerName}`}
            size="small"
            variant="outlined"
            sx={{ alignSelf: "flex-start" }}
          />
          {entry.sickLeave && (
            <Typography variant="body2" color="text.secondary">
              Sick leave: {entry.sickLeave.startDate} to{" "}
              {entry.sickLeave.endDate}
            </Typography>
          )}
        </Stack>
      );

    case "HealthCheck":
      return (
        <Stack spacing={0.75} sx={{ mt: 1 }}>
          <Chip
            icon={<HealthAndSafety />}
            label="Health Check"
            size="small"
            variant="outlined"
            sx={{ alignSelf: "flex-start" }}
          />
          <Box>{renderHealthCheckRating(entry.healthCheckRating)}</Box>
        </Stack>
      );

    default:
      return assertNever(entry);
  }
};

export default EntryDetails;
