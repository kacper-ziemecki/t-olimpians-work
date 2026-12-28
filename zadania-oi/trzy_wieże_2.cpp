// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla prefiksu liczymy trojke roznic (B-S, S-C, B-C). Fragment (j,i] jest dobry, gdy trojki
//    prefiksow j oraz i roznia sie na kazdej wspolrzednej.
// 2. Dla kazdego i szukamy najmniejszego dobrego j. Wystarczy rozwazac te j, ktore dla jakiejs
//    trojki moga byc pierwsze, czyli kazdy wczesniejszy kandydat pokrywa sie z nia na pewnej
//    wspolrzednej, a j na zadnej. Takich j jest najwyzej kilka (do 7).
// 3. Pamietamy wszystkie minimalne czesciowe trojki "trafiajace" w kazdego dotychczasowego
//    kandydata. Prefiks j jest nowym kandydatem, gdy pewna z nich jest z nim rozlaczna - wtedy
//    dopisujemy do niej wartosc z j na kazdej wolnej wspolrzednej.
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

typedef array<int,3> T;
const int E=INT_MAX; // wolna wspolrzedna

bool disjoint(const T &a,const T &b){ return a[0]!=b[0] && a[1]!=b[1] && a[2]!=b[2]; }

void solve(){
    int n;
    string s;
    cin>>n>>s;
    vector<T> p(n+1);
    int b=0,g=0,c=0;
    for(int i=0;i<=n;i++){
        p[i]={b-g,g-c,b-c};
        if(i<n) (s[i]=='B' ? b : s[i]=='S' ? g : c)++;
    }
    vector<T> part={{E,E,E}};
    vector<int> cand;
    for(int j=0;j<=n;j++){
        bool is=false;
        for(auto &h:part) is|=disjoint(h,p[j]);
        if(!is) continue;
        cand.pb(j);
        vector<T> nw;
        for(auto h:part){
            if(!disjoint(h,p[j])){ nw.pb(h); continue; }
            for(int t=0;t<3;t++)
                if(h[t]==E) h[t]=p[j][t], nw.pb(h), h[t]=E;
        }
        sort(nw.begin(),nw.end());
        nw.erase(unique(nw.begin(),nw.end()),nw.end());
        part=nw;
    }
    int ans=0;
    for(int i=1;i<=n;i++)
        for(int j:cand){
            if(j>=i-ans) break;
            if(disjoint(p[i],p[j])){ ans=i-j; break; }
        }
    if(ans) cout<<ans<<endl;
    else cout<<"NIE"<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
