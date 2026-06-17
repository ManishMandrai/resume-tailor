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
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#1a1a1a",
    backgroundColor: "#ffffff",
    paddingTop: 48,
    paddingBottom: 48,
    paddingHorizontal: 56,
    lineHeight: 1.5,
  },
  name: {
    fontSize: 26,
    fontFamily: "Helvetica-Bold",
    color: "#111111",
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  contact: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
    fontSize: 9,
    color: "#555555",
  },
  contactItem: {
    color: "#555555",
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: "#6366f1",
    marginBottom: 8,
    marginTop: 16,
  },
  summary: {
    fontSize: 10,
    color: "#333333",
    lineHeight: 1.6,
    marginBottom: 4,
  },
  expEntry: {
    marginBottom: 12,
  },
  expHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 2,
  },
  expTitle: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#111111",
  },
  expCompany: {
    fontSize: 10,
    color: "#444444",
  },
  expDate: {
    fontSize: 9,
    color: "#777777",
  },
  bullet: {
    flexDirection: "row",
    marginTop: 3,
    paddingLeft: 4,
  },
  bulletDot: {
    width: 12,
    fontSize: 10,
    color: "#6366f1",
  },
  bulletText: {
    flex: 1,
    fontSize: 9.5,
    color: "#333333",
    lineHeight: 1.5,
  },
  skillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
  },
  skillPill: {
    backgroundColor: "#f4f4f5",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    fontSize: 9,
    color: "#333333",
  },
  eduEntry: {
    marginBottom: 8,
  },
  eduDegree: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#111111",
  },
  eduInstitution: {
    fontSize: 9.5,
    color: "#555555",
  },
  link: {
    color: "#555555",
    textDecoration: "none",
  },
});

interface Props {
  data: ResumeData;
}

export default function MinimalTemplate({ data }: Props) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <Text style={styles.name}>{data.name}</Text>
        <View style={styles.contact}>
          {data.email && (
            <Link src={`mailto:${data.email}`} style={styles.link}>
              <Text style={styles.contactItem}>{data.email}</Text>
            </Link>
          )}
          {data.phone && <Text style={styles.contactItem}>{data.phone}</Text>}
          {data.location && <Text style={styles.contactItem}>{data.location}</Text>}
          {data.linkedin && (
            <Link src={data.linkedin} style={styles.link}>
              <Text style={styles.contactItem}>LinkedIn</Text>
            </Link>
          )}
          {data.website && (
            <Link src={data.website} style={styles.link}>
              <Text style={styles.contactItem}>Portfolio</Text>
            </Link>
          )}
        </View>

        <View style={styles.divider} />

        {/* Summary */}
        {data.summary && (
          <>
            <Text style={styles.sectionTitle}>Summary</Text>
            <Text style={styles.summary}>{data.summary}</Text>
          </>
        )}

        {/* Experience */}
        {data.experience?.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Experience</Text>
            {data.experience.map((exp, i) => (
              <View key={i} style={styles.expEntry}>
                <View style={styles.expHeader}>
                  <View>
                    <Text style={styles.expTitle}>{exp.title}</Text>
                    <Text style={styles.expCompany}>
                      {exp.company}
                      {exp.location ? ` · ${exp.location}` : ""}
                    </Text>
                  </View>
                  <Text style={styles.expDate}>
                    {exp.startDate} – {exp.endDate}
                  </Text>
                </View>
                {exp.bullets?.map((bullet, j) => (
                  <View key={j} style={styles.bullet}>
                    <Text style={styles.bulletDot}>·</Text>
                    <Text style={styles.bulletText}>{bullet}</Text>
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
                  <View>
                    <Text style={styles.eduDegree}>
                      {edu.degree}
                      {edu.field ? ` in ${edu.field}` : ""}
                    </Text>
                    <Text style={styles.eduInstitution}>
                      {edu.institution}
                      {edu.gpa ? ` · GPA: ${edu.gpa}` : ""}
                    </Text>
                  </View>
                  <Text style={styles.expDate}>{edu.graduationDate}</Text>
                </View>
              </View>
            ))}
          </>
        )}

        {/* Skills */}
        {data.skills?.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Skills</Text>
            <View style={styles.skillsRow}>
              {data.skills.map((skill, i) => (
                <Text key={i} style={styles.skillPill}>
                  {skill}
                </Text>
              ))}
            </View>
          </>
        )}
      </Page>
    </Document>
  );
}
