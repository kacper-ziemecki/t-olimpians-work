// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Plany przetwarzamy offline w kolejnosci czasu m, a przedmioty dodajemy w kolejnosci czasu a (musi byc a<=m).
// 2. best[k] = najwiekszy mozliwy najwczesniejszy moment odbioru wsrod zestawow o wartosci dokladnie k (plecak).
// 3. Plan sie uda, gdy best[k] > m+s.
// 4. Zabranych przedmiotow nie trzeba usuwac: maja maly moment odbioru, wiec same odpadaja w porownaniu.
// 5. Koszt to n*100000.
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

const int K=100000;
int best[K+1];

void solve(){
    int n=rd();
    vector<array<int,3>> t(n);
    for(auto& [a,b,c]:t) c=rd(), a=rd(), b=rd();
    sort(t.begin(),t.end());
    int q=rd();
    vector<array<int,4>> plan(q);
    for(int i=0;i<q;i++){
        auto& [m,k,s,id]=plan[i];
        m=rd(), k=rd(), s=rd(), id=i;
    }
    sort(plan.begin(),plan.end());
    vector<bool> ok(q);
    best[0]=INT_MAX;
    int i=0;
    for(auto& [m,k,s,id]:plan){
        for(;i<n && t[i][0]<=m;i++){
            int b=t[i][1],c=t[i][2];
            for(int j=K;j>=c;j--) best[j]=max(best[j],min(best[j-c],b));
        }
        ok[id]=best[k]>m+s;
    }
    for(int j=0;j<q;j++) cout<<(ok[j] ? "TAK\n" : "NIE\n");
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
