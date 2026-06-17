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

const HEADER_BG = "#6366f1";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#1a1a1a",
    backgroundColor: "#ffffff",
  },
  header: {
    backgroundColor: HEADER_BG,
    paddingTop: 36,
    paddingBottom: 28,
    paddingHorizontal: 50,
  },
  name: {
    fontSize: 30,
    fontFamily: "Helvetica-Bold",
    color: "#ffffff",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  tagline: {
    fontSize: 11,
    color: "#e0e7ff",
    marginBottom: 14,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  contactItem: {
    fontSize: 9,
    color: "#eef2ff",
  },
  body: {
    paddingTop: 24,
    paddingBottom: 40,
    paddingHorizontal: 50,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: HEADER_BG,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 10,
    marginTop: 18,
  },
  sectionAccentBar: {
    width: 28,
    height: 3,
    backgroundColor: HEADER_BG,
    marginBottom: 8,
  },
  summary: {
    fontSize: 10.5,
    color: "#333333",
    lineHeight: 1.6,
  },
  expEntry: {
    marginBottom: 13,
    paddingLeft: 12,
    borderLeftWidth: 2,
    borderLeftColor: "#e0e7ff",
  },
  expHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  expTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#111111",
  },
  expCompany: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: HEADER_BG,
    marginBottom: 4,
  },
  expDate: {
    fontSize: 9,
    color: "#777777",
  },
  bullet: {
    flexDirection: "row",
    marginTop: 3,
  },
  bulletDot: {
    width: 12,
    fontSize: 10,
    color: HEADER_BG,
  },
  bulletText: {
    flex: 1,
    fontSize: 9.5,
    color: "#333333",
    lineHeight: 1.5,
  },
  eduEntry: {
    marginBottom: 8,
  },
  eduDegree: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    color: "#111111",
  },
  eduSub: {
    fontSize: 9.5,
    color: "#555555",
  },
  skillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillPill: {
    backgroundColor: HEADER_BG,
    color: "#ffffff",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
  },
  link: {
    color: "#eef2ff",
    textDecoration: "none",
  },
});

interface Props {
  data: ResumeData;
}

export default function BoldTemplate({ data }: Props) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Bold Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{data.name}</Text>
          {data.experience?.[0]?.title && (
            <Text style={styles.tagline}>{data.experience[0].title}</Text>
          )}
          <View style={styles.contactRow}>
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
        </View>

        <View style={styles.body}>
          {/* Summary */}
          {data.summary && (
            <>
              <View style={styles.sectionAccentBar} />
              <Text style={styles.sectionTitle}>Profile</Text>
              <Text style={styles.summary}>{data.summary}</Text>
            </>
          )}

          {/* Experience */}
          {data.experience?.length > 0 && (
            <>
              <View style={styles.sectionAccentBar} />
              <Text style={styles.sectionTitle}>Experience</Text>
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
                    {exp.location ? ` · ${exp.location}` : ""}
                  </Text>
                  {exp.bullets?.map((b, j) => (
                    <View key={j} style={styles.bullet}>
                      <Text style={styles.bulletDot}>★</Text>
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
              <View style={styles.sectionAccentBar} />
              <Text style={styles.sectionTitle}>Education</Text>
              {data.education.map((edu, i) => (
                <View key={i} style={styles.eduEntry}>
                  <View style={styles.expHeader}>
                    <Text style={styles.eduDegree}>
                      {edu.degree}
                      {edu.field ? ` in ${edu.field}` : ""}
                    </Text>
                    <Text style={styles.expDate}>{edu.graduationDate}</Text>
                  </View>
                  <Text style={styles.eduSub}>
                    {edu.institution}
                    {edu.gpa ? ` · GPA: ${edu.gpa}` : ""}
                  </Text>
                </View>
              ))}
            </>
          )}

          {/* Skills */}
          {data.skills?.length > 0 && (
            <>
              <View style={styles.sectionAccentBar} />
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
        </View>
      </Page>
    </Document>
  );
}
