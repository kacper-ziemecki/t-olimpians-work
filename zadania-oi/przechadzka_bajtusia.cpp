// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Palindrom budujemy od srodka: stan to para (a,b) = poczatek i koniec trasy o palindromicznym opisie.
// 2. Na start: pary (v,v) dlugosci 0 i pojedyncze ulice (u,v) dlugosci 1.
// 3. Rozszerzenie: ulica a'->a i ulica b->b' z ta sama litera daje (a',b') o dlugosci wiekszej o 2. To zwykly BFS.
// 4. Zeby nie sprawdzac par ulic (m^2), krok dzielimy na dwa: najpierw a'->a z litera c (stan posredni (a',b,c)),
//    potem b->b' z litera c. Kazdy stan posredni rozwijamy raz, wiec razem jest O(n*m).
// 5. Zapamietujemy poprzednia pare i litere, zeby odtworzyc opis.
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

typedef pair<int,int> pii;

int dist[401][401];
pii from[401][401];
char let[401][401];
bool used[401][401][26];
vector<int> out[401][26];
vector<pii> in[401];

void solve(){
    int n,m;
    cin>>n>>m;
    memset(dist,-1,sizeof(dist));
    vector<pii> q;
    for(int i=1;i<=n;i++) dist[i][i]=0, q.pb({i,i});
    while(m--){
        int a,b;
        char c;
        cin>>a>>b>>c;
        out[a][c-'a'].pb(b);
        in[b].pb({a,c-'a'});
        dist[a][b]=1;
        let[a][b]=c;
        q.pb({a,b});
    }
    for(int i=0;i<(int)q.size();i++){
        auto [a,b]=q[i];
        for(auto [x,c]:in[a]) if(!used[x][b][c]){
            used[x][b][c]=true;
            for(int y:out[b][c]) if(dist[x][y]<0){
                dist[x][y]=dist[a][b]+2;
                from[x][y]={a,b};
                let[x][y]=c+'a';
                q.pb({x,y});
            }
        }
    }
    int d,a,b;
    cin>>d>>a;
    while(--d){
        cin>>b;
        cout<<dist[a][b];
        if(dist[a][b]>0){
            string s;                          // litery od zewnatrz do srodka
            pii v={a,b};
            while(dist[v.first][v.second]>1) s+=let[v.first][v.second], v=from[v.first][v.second];
            string r(s.rbegin(),s.rend());
            if(dist[v.first][v.second]==1) s+=let[v.first][v.second];
            cout<<' '<<s<<r;
        }
        cout<<'\n';
        a=b;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
