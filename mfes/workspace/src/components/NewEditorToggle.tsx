import React, { useEffect, useState } from 'react';
import { Box, FormControlLabel, Switch, Typography } from '@mui/material';
import {
  isNewEditorEnabled,
  NEW_EDITOR_CHANGE_EVENT,
  setNewEditorEnabled,
} from '@workspace/utils/newEditor';

/** Switch that turns the new single content editor on/off (stored as localStorage `neweditor` = "yes"). */
const NewEditorToggle: React.FC = () => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const sync = () => setEnabled(isNewEditorEnabled());
    sync();
    window.addEventListener(NEW_EDITOR_CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(NEW_EDITOR_CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return (
    <Box sx={{ px: 1, pt: 1 }}>
      <FormControlLabel
        sx={{ m: 0, width: '100%', justifyContent: 'space-between' }}
        control={
          <Switch
            checked={enabled}
            onChange={(e) => setNewEditorEnabled(e.target.checked)}
            inputProps={{ 'aria-label': 'Use the new content editor' }}
          />
        }
        label={
          <Typography fontSize={16} fontWeight={500} fontFamily="Poppins">
            New editor
          </Typography>
        }
        labelPlacement="start"
      />
    </Box>
  );
};

export default NewEditorToggle;
