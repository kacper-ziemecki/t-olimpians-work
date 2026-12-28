// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przydzial czapek to kolejnosc, w ktorej kazdy krasnal poza 1 i 2 ma tyle samo przyjaciol przed soba i za soba.
// 2. Pierwszy krasnal (z przyjaciolmi) nie ma nikogo przed soba, a ostatni nikogo za soba, wiec musza to byc 1 i 2.
//    Odwrocenie kolejnosci nic nie psuje, zatem 1 moze byc pierwszy, a 2 ostatni.
// 3. Gdy dokladnie polowa przyjaciol krasnala jest juz ustawiona, on sam musi stanac przed kazdym kolejnym z nich.
//    Wybor jest wymuszony, wiec stawiamy go od razu (kolejka jak w BFS).
// 4. Na koncu sprawdzamy, czy ustawiono wszystkich i czy warunek z punktu 1 jest spelniony.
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

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

void solve(){
    int n=rd(),m=rd();
    vector<vector<int>> g(n+1);
    while(m--){
        int a=rd(),b=rd();
        g[a].pb(b);
        g[b].pb(a);
    }
    vector<int> h(n+1),cnt(n+1),q={1};
    for(int v=3;v<=n;v++) if(g[v].empty()) q.pb(v);
    for(size_t i=0;i<q.size();i++){
        int v=q[i];
        h[v]=i+1;
        for(int u:g[v]) if(++cnt[u]*2==(int)g[u].size() && u>2) q.pb(u);
    }
    h[2]=n;
    bool ok=(int)q.size()==n-1;
    for(int v=3;v<=n && ok;v++){
        int lower=0;
        for(int u:g[v]) lower+=h[u]<h[v];
        ok=lower*2==(int)g[v].size();
    }
    if(!ok){
        cout << "NIE" << endl;
        return;
    }
    cout << "TAK\n";
    for(int v=1;v<=n;v++) cout << h[v] << " \n"[v==n];
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
