import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Assessment } from "@/types/assessment"

interface ReviewStepProps {
  data: Assessment
}

export function ReviewStep({ data }: ReviewStepProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Review Assessment</CardTitle>
        <CardDescription>Review your assessment before publishing</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-6">
          {/* Assessment Details */}
          <div>
            <h3 className="font-medium text-lg mb-4">Assessment Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Title</span>
                  <p className="text-sm">{data.title}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Description</span>
                  <p className="text-sm">{data.description}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Category</span>
                  <p className="text-sm">{data.category}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Difficulty</span>
                  <Badge variant="outline" className="ml-2">
                    {data.difficulty}
                  </Badge>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Time Limit</span>
                  <p className="text-sm">{data.timeLimit || 'No limit'} minutes</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Max Attempts</span>
                  <p className="text-sm">{data.maxAttempts}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Passing Score</span>
                  <p className="text-sm">{data.passingScore}%</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Status</span>
                  <Badge variant={data.status === 'published' ? 'default' : 'secondary'} className="ml-2">
                    {data.status}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Assessment Settings */}
          <div>
            <h3 className="font-medium text-lg mb-4">Assessment Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Show Results</span>
                  <p className="text-sm capitalize">{data.showResults.replace('_', ' ')}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Allow Review</span>
                  <p className="text-sm">{data.allowReview ? 'Yes' : 'No'}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Available From</span>
                  <p className="text-sm">{data.availableFrom ? new Date(data.availableFrom).toLocaleDateString() : 'Not set'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Due Date</span>
                  <p className="text-sm">{data.dueDate ? new Date(data.dueDate).toLocaleDateString() : 'Not set'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Adaptive Settings */}
          {data.adaptiveEnabled && (
            <div>
              <h3 className="font-medium text-lg mb-4">Adaptive Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Difficulty Adjustment</span>
                    <Badge variant={data.adaptiveDifficultyAdjustment ? 'default' : 'secondary'}>
                      {data.adaptiveDifficultyAdjustment ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Personalized Feedback</span>
                    <Badge variant={data.adaptivePersonalizedFeedback ? 'default' : 'secondary'}>
                      {data.adaptivePersonalizedFeedback ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Adaptive Sequencing</span>
                    <Badge variant={data.adaptiveSequencing ? 'default' : 'secondary'}>
                      {data.adaptiveSequencing ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tags */}
          {(data.tags || []).length > 0 && (
            <div>
              <h3 className="font-medium text-lg mb-4">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {(data.tags || []).map((tag, index) => (
                  <Badge key={index} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Scenarios */}
          <div>
            <h3 className="font-medium text-lg mb-4">Scenarios ({(data.scenarios || []).length})</h3>
            <div className="space-y-4">
              {(data.scenarios || []).map((scenario, index) => (
                <div key={scenario.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium bg-gray-100 px-2 py-1 rounded">#{index + 1}</span>
                      <div>
                        <h4 className="font-medium">{scenario.title}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">{scenario.type}</Badge>
                          <Badge variant="secondary">{scenario.hotspots?.length || 0} hotspots</Badge>
                          <Badge variant="outline">{scenario.difficulty}</Badge>
                          <Badge variant="outline">{scenario.estimatedDuration}min</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {scenario.description && (
                    <p className="text-sm text-muted-foreground mb-3">{scenario.description}</p>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-muted-foreground">Category:</span>
                      <p>{scenario.category}</p>
                    </div>
                    <div>
                      <span className="font-medium text-muted-foreground">Total Points:</span>
                      <p>{scenario.totalPoints}</p>
                    </div>
                    <div>
                      <span className="font-medium text-muted-foreground">Published:</span>
                      <p>{scenario.isPublished ? 'Yes' : 'No'}</p>
                    </div>
                  </div>

                  {(scenario.tags || []).length > 0 && (
                    <div className="mt-3">
                      <span className="text-sm font-medium text-muted-foreground">Tags:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {(scenario.tags || []).map((tag, tagIndex) => (
                          <Badge key={tagIndex} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {scenario.hotspots && scenario.hotspots.length > 0 && (
                    <div className="mt-4">
                      <h5 className="text-sm font-medium mb-2">Hotspots ({scenario.hotspots.length}):</h5>
                      <div className="space-y-2">
                        {scenario.hotspots.map((hotspot) => (
                          <div key={hotspot.id} className="p-3 bg-gray-50 rounded border">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="secondary" className="text-xs">
                                {hotspot.type}
                              </Badge>
                              <span className="font-medium text-sm">{hotspot.title}</span>
                              {hotspot.points && (
                                <Badge variant="outline" className="text-xs">
                                  {hotspot.points} pts
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mb-2">{hotspot.content}</p>
                            <div className="text-xs text-muted-foreground">
                              Position: Yaw {hotspot.position.yaw}°, Pitch {hotspot.position.pitch}°
                            </div>
                            {hotspot.choices && hotspot.choices.length > 0 && (
                              <div className="mt-2">
                                <p className="text-xs font-medium text-muted-foreground">Choices:</p>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {hotspot.choices.map((choice, choiceIndex) => (
                                    <Badge key={choiceIndex} variant={choice.correct ? "default" : "secondary"} className="text-xs">
                                      {choice.text}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
