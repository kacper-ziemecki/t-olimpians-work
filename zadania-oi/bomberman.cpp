// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Bomba czysci krzyz: kawalek wiersza i kolumny ograniczony litymi skalami.
// 2. Droga korzystajaca z bomby wchodzi do krzyza w polu a (zwyklymi polami), idzie po krzyzu do b i wychodzi.
//    Po krzyzu droga z a do b ma dlugosc rowna odleglosci miejskiej.
// 3. A[x] = odleglosc z P do x po pustych polach (mur: 1 + najlepszy sasiad), podobnie B[x] od K.
// 4. MA[z] = min po x z krzyza o srodku z wartosci A[x]+odleglosc(x,z) - liczymy czterema przejsciami po planszy.
//    Wynik to min po z z MA[z]+MB[z]: krzyz o srodku z, a pary z jednego wiersza obsluguje z rowne jednemu z koncow.
// 5. Droge odtwarzamy zwyklym BFS po planszy z wysadzonym krzyzem.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

const int INF=1e9;
int n;
vector<string> g;
const int dx[]={0,0,-1,1},dy[]={-1,1,0,0};
const char L[]="LPGD";

bool in(int x,int y){ return x>=0 && y>=0 && x<n && y<n; }

// odleglosci po pustych polach
vector<int> bfs(int s){
    vector<int> d(n*n,INF),q={s};
    d[s]=0;
    for(int i=0;i<(int)q.size();i++){
        int x=q[i]/n,y=q[i]%n;
        for(int k=0;k<4;k++){
            int a=x+dx[k],b=y+dy[k];
            if(in(a,b) && g[a][b]=='.' && d[a*n+b]==INF){
                d[a*n+b]=d[q[i]]+1;
                q.pb(a*n+b);
            }
        }
    }
    return d;
}

// najlepsze dojscie do srodka krzyza
vector<int> cross(vector<int> d){
    vector<int> e=d;
    for(int x=0;x<n;x++)                     // mury: wejscie od najlepszego sasiada
        for(int y=0;y<n;y++)
            if(g[x][y]=='#')
                for(int k=0;k<4;k++){
                    int a=x+dx[k],b=y+dy[k];
                    if(in(a,b) && g[a][b]=='.') e[x*n+y]=min(e[x*n+y],d[a*n+b]+1);
                }
    vector<int> m=e;
    for(int i=0;i<n;i++){
        int r[4]={INF,INF,INF,INF};          // cztery kierunki zamiatania
        for(int j=0;j<n;j++){
            int c[4]={i*n+j,i*n+n-1-j,j*n+i,(n-1-j)*n+i};
            for(int k=0;k<4;k++){
                if(g[c[k]/n][c[k]%n]=='X') r[k]=INF;
                else{
                    r[k]=min(r[k]+1,e[c[k]]);
                    m[c[k]]=min(m[c[k]],r[k]);
                }
            }
        }
    }
    return m;
}

void solve(){
    cin >> n;
    g.resize(n);
    int p=0,q=0;
    for(int i=0;i<n;i++){
        cin >> g[i];
        for(int j=0;j<n;j++){
            if(g[i][j]=='P') p=i*n+j,g[i][j]='.';
            if(g[i][j]=='K') q=i*n+j,g[i][j]='.';
        }
    }
    vector<int> a=cross(bfs(p)),b=cross(bfs(q));
    int best=INF,z=-1;
    for(int i=0;i<n*n;i++)
        if(g[i/n][i%n]!='X' && a[i]+b[i]<best) best=a[i]+b[i],z=i;
    if(z<0){
        cout << "NIE\n";
        return;
    }
    for(int k=0;k<4;k++)                     // wybuch
        for(int x=z/n,y=z%n;in(x,y) && g[x][y]!='X';x+=dx[k],y+=dy[k]) g[x][y]='.';
    vector<int> d=bfs(q);                    // od konca, zeby droge odczytac od poczatku
    cout << d[p] << '\n' << z/n+1 << ' ' << z%n+1 << '\n';
    string s;
    for(int x=p/n,y=p%n;x*n+y!=q;)
        for(int k=0;k<4;k++){
            int u=x+dx[k],v=y+dy[k];
            if(in(u,v) && d[u*n+v]==d[x*n+y]-1){
                s+=L[k];
                x=u;
                y=v;
                break;
            }
        }
    cout << s << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
