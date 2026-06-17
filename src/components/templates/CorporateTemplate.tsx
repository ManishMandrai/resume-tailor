import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Link,
} from "@react-pdf/renderer";
import { ResumeData } from "@/src/types/resume";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Times-Roman",
    fontSize: 10.5,
    color: "#1a1a1a",
    backgroundColor: "#ffffff",
    paddingTop: 50,
    paddingBottom: 50,
    paddingHorizontal: 60,
    lineHeight: 1.5,
  },
  headerWrap: {
    alignItems: "center",
    marginBottom: 14,
  },
  name: {
    fontSize: 22,
    fontFamily: "Times-Bold",
    color: "#111111",
    letterSpacing: 1,
    textAlign: "center",
    textTransform: "uppercase",
    marginBottom: 6,
  },
  contactRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    fontSize: 9.5,
    color: "#333333",
  },
  topDivider: {
    borderBottomWidth: 2,
    borderBottomColor: "#1a1a1a",
    marginBottom: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Times-Bold",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    color: "#111111",
    marginTop: 16,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#999999",
    paddingBottom: 3,
  },
  summary: {
    fontSize: 10,
    color: "#222222",
    lineHeight: 1.6,
    textAlign: "justify",
  },
  expEntry: {
    marginBottom: 11,
  },
  expHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  expTitle: {
    fontSize: 10.5,
    fontFamily: "Times-Bold",
    color: "#111111",
  },
  expCompany: {
    fontSize: 10,
    fontFamily: "Times-Italic",
    color: "#333333",
    marginBottom: 3,
  },
  expDate: {
    fontSize: 9.5,
    color: "#444444",
    fontFamily: "Times-Italic",
  },
  bullet: {
    flexDirection: "row",
    marginTop: 3,
    paddingLeft: 6,
  },
  bulletDot: {
    width: 14,
    fontSize: 10,
    color: "#111111",
  },
  bulletText: {
    flex: 1,
    fontSize: 9.5,
    color: "#222222",
    lineHeight: 1.5,
  },
  eduEntry: {
    marginBottom: 7,
  },
  eduDegree: {
    fontSize: 10.5,
    fontFamily: "Times-Bold",
    color: "#111111",
  },
  eduSub: {
    fontSize: 9.5,
    fontFamily: "Times-Italic",
    color: "#333333",
  },
  skillsText: {
    fontSize: 10,
    color: "#222222",
    lineHeight: 1.6,
  },
  link: {
    color: "#333333",
    textDecoration: "none",
  },
});

interface Props {
  data: ResumeData;
}

export default function CorporateTemplate({ data }: Props) {
  const contactParts = [
    data.location,
    data.phone,
    data.email,
    data.linkedin,
  ].filter(Boolean);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.headerWrap}>
          <Text style={styles.name}>{data.name}</Text>
          <View style={styles.contactRow}>
            {contactParts.map((part, i) => (
              <React.Fragment key={i}>
                {i > 0 && <Text style={{ color: "#666666" }}>|</Text>}
                {part === data.email ? (
                  <Link src={`mailto:${data.email}`} style={styles.link}>
                    <Text>{part}</Text>
                  </Link>
                ) : (
                  <Text style={{ color: "#333333" }}>{part}</Text>
                )}
              </React.Fragment>
            ))}
          </View>
        </View>

        <View style={styles.topDivider} />

        {/* Summary */}
        {data.summary && (
          <>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.summary}>{data.summary}</Text>
          </>
        )}

        {/* Experience */}
        {data.experience?.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Professional Experience</Text>
            {data.experience.map((exp, i) => (
              <View key={i} style={styles.expEntry}>
                <View style={styles.expHeader}>
                  <Text style={styles.expTitle}>{exp.title}</Text>
                  <Text style={styles.expDate}>
                    {exp.startDate} – {exp.endDate}
                  </Text>
                </View>
                <Text style={styles.expCompany}>
                  {exp.company}
                  {exp.location ? `, ${exp.location}` : ""}
                </Text>
                {exp.bullets?.map((b, j) => (
                  <View key={j} style={styles.bullet}>
                    <Text style={styles.bulletDot}>•</Text>
                    <Text style={styles.bulletText}>{b}</Text>
                  </View>
                ))}
              </View>
            ))}
          </>
        )}

        {/* Education */}
        {data.education?.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Education</Text>
            {data.education.map((edu, i) => (
              <View key={i} style={styles.eduEntry}>
                <View style={styles.expHeader}>
                  <Text style={styles.eduDegree}>
                    {edu.degree}
                    {edu.field ? `, ${edu.field}` : ""}
                  </Text>
                  <Text style={styles.expDate}>{edu.graduationDate}</Text>
                </View>
                <Text style={styles.eduSub}>
                  {edu.institution}
                  {edu.gpa ? ` — GPA: ${edu.gpa}` : ""}
                </Text>
              </View>
            ))}
          </>
        )}

        {/* Skills */}
        {data.skills?.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Core Competencies</Text>
            <Text style={styles.skillsText}>{data.skills.join("   •   ")}</Text>
          </>
        )}
      </Page>
    </Document>
  );
}
