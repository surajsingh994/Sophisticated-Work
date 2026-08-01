const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf-8');

// The sed caused `<Route <Route path="/meetings"...`.
// Let's replace the whole section.
const newContent = content.replace(
  /<Route\s*<Route\s*path="\/meetings"[\s\S]*?path="\/projects"/,
  `<Route
                                          path="/meetings"
                                          element={<MeetingsDirectory />}
                                        />
                                        <Route
                                          path="/meetings/new"
                                          element={<NewMeeting />}
                                        />
                                        <Route
                                          path="/meetings/:meetingId"
                                          element={<MeetingView />}
                                        />
                                        <Route
                                          path="/projects"`
);

fs.writeFileSync('src/App.tsx', newContent);
