const ticketEvents = require("./eventEmitter");
const logActivity = require("./activityLogger");

ticketEvents.on("ticketCreated", (data) => {
  logActivity({ ...data, event: "TICKET_CREATED" });
});

ticketEvents.on("ticketUpdated", (data) => {
  logActivity({ ...data, event: "TICKET_UPDATED" });
});

ticketEvents.on("statusChanged", (data) => {
  logActivity({ ...data, event: "STATUS_CHANGED" });
});

ticketEvents.on("commentAdded", (data) => {
  logActivity({ ...data, event: "COMMENT_ADDED" });
});

ticketEvents.on("ticketResolved", (data) => {
  logActivity({ ...data, event: "TICKET_RESOLVED" });
});

module.exports = ticketEvents;