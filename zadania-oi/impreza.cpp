// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. W parze osob, ktore sie nie znaja, co najwyzej jedna nalezy do kliki rozmiaru 2n/3.
// 2. Dopoki sa dwie nieznajace sie osoby, usuwamy obie. Osob spoza kliki jest n/3, wiec usuniemy najwyzej n/3 par,
//    czyli 2n/3 osob.
// 3. Zostaje co najmniej n/3 osob, ktore wszystkie sie znaja.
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
    const int N=3001;
    static bitset<N> know[N];
    int n=rd(),m=rd();
    while(m--){
        int a=rd(),b=rd();
        know[a][b]=know[b][a]=1;
    }
    vector<char> out(n+1);
    for(int i=1;i<=n;i++) for(int j=i+1;j<=n && !out[i];j++)
        if(!out[j] && !know[i][j]) out[i]=out[j]=1;
    int left=n/3;
    for(int i=1;i<=n && left;i++) if(!out[i]) cout<<i<<(--left?' ':'\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
