// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla miejsca spotkania p Bitek powinien zaczac kradziez jak najpozniej: A[p] to najwieksza pozycja pierwszego
//    okradzionego domu, gdy ostatni to p. Symetrycznie B[p] dla Bajtka (najmniejsza pozycja).
// 2. Kolory w ciagu sa rozne, wiec kazdy dom zmienia tylko jeden stan: dp[k] = dp[k-1] dla jego miejsca k w ciagu.
//    A i B liczymy w O(n).
// 3. Bandyci mieszkaja w domach koloru C: jeden przed A[p], drugi za B[p]. Najlepiej wziac pierwszy i ostatni dom koloru C.
// 4. far[i] = najdalszy ostatni dom wsrod kolorow, ktorych pierwszy dom jest przed i.
//    Spotkanie w p jest mozliwe, gdy far[A[p]] > B[p].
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

int n,k;
vector<int> c;

// poz. pierwszego domu ciagu konczacego sie w kazdym domu (0 - brak), domy przegladamy w podanym kierunku
vector<int> starts(const vector<int>& seq,bool rev){
    int m=seq.size();
    vector<int> id(k+1),dp(m+1),res(n+1);
    for(int i=0;i<m;i++) id[seq[i]]=i+1;
    for(int t=1;t<=n;t++){
        int i=rev ? n+1-t : t,x=id[c[i]];
        if(x) dp[x]=x==1 ? i : dp[x-1];
        if(x==m) res[i]=dp[x];
    }
    return res;
}

void solve(){
    n=rd(), k=rd();
    c.resize(n+1);
    for(int i=1;i<=n;i++) c[i]=rd();
    int m=rd(),l=rd();
    vector<int> x(m),y(l);
    for(int& v:x) v=rd();
    for(int& v:y) v=rd();
    vector<int> A=starts(x,false),B=starts(y,true);
    vector<int> last_(k+1),far_(n+2),res;
    for(int i=1;i<=n;i++) last_[c[i]]=i;
    // last_[c[i]] dla kolejnych domow i daje to samo maksimum, co tylko dla pierwszych domow kolorow
    for(int i=1;i<=n;i++) far_[i+1]=max(far_[i],last_[c[i]]);
    for(int p=1;p<=n;p++) if(A[p] && B[p] && far_[A[p]]>B[p]) res.pb(p);
    cout<<res.size()<<'\n';
    for(int i=0;i<(int)res.size();i++) cout<<(i ? " " : "")<<res[i];
    cout<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
