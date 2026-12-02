package com.cubetech.events;

import java.util.List;

import com.cubetech.events.registration.AttendeeRow;

final class CsvExport {
    private CsvExport() {
    }

    static String toCsv(List<AttendeeRow> rows) {
        StringBuilder sb = new StringBuilder("\uFEFF");
        sb.append("Name,Email,Mobile,Ticket Code,Status,Registered At,Checked In At,Checked In By\r\n");
        for (AttendeeRow r : rows) {
            sb.append(cell(r.fullName())).append(',')
              .append(cell(r.email())).append(',')
              .append("=\"").append(r.mobile()).append("\",")
              .append(cell(r.ticketCode())).append(',')
              .append(cell(r.status().name())).append(',')
              .append(cell(r.registeredAt())).append(',')
              .append(cell(r.checkedInAt())).append(',')
              .append(cell(r.checkedInBy())).append("\r\n");
        }
        return sb.toString();
    }

    private static String cell(String value) {
        if (value == null) {
            return "";
        }
        String v = value;
        if (!v.isEmpty() && "=+-@".indexOf(v.charAt(0)) >= 0) {
            v = "'" + v;
        }
        return "\"" + v.replace("\"", "\"\"") + "\"";
    }
}
