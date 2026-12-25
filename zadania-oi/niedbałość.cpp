// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech W to wspolny podciag. Litere c mozna wstawic w dana przerwe W wtedy, gdy wystepuje
//    w obu slowach scisle miedzy najwczesniejszym ulozeniem czesci przed przerwa
//    i najpozniejszym ulozeniem czesci za nia.
// 2. Idziemy od lewej i dopychamy przerwy. Czesc za biezaca przerwa trzymamy na stosie razem
//    z pozycjami najpozniejszego ulozenia.
// 3. Jesli cos da sie wstawic, kladziemy to na stos (na ostatnim mozliwym miejscu). Jesli nie,
//    to przerwa jest gotowa: zdejmujemy litere ze stosu, dopisujemy ja do wyniku i przesuwamy
//    najwczesniejsze ulozenie.
// 4. Gotowe przerwy juz sie nie popsuja, bo pozniejsze wstawienia tylko je zwezaja.
//    Czas O(4(n+m)) dzieki tablicom nastepnych i poprzednich wystapien.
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

const string A="ACGT";
typedef vector<array<int,4>> T;

// nxt[i][c] = pierwsze c na pozycji >= i, prv[i][c] = ostatnie c na pozycji < i
void build(const string &s,T &nxt,T &prv){
    int n=s.size();
    nxt.resize(n+1);
    prv.resize(n+1);
    nxt[n].fill(n);
    prv[0].fill(-1);
    for(int i=n-1;i>=0;i--) nxt[i]=nxt[i+1], nxt[i][A.find(s[i])]=i;
    for(int i=0;i<n;i++) prv[i+1]=prv[i], prv[i+1][A.find(s[i])]=i;
}

void solve(){
    string s,t,ans;
    cin>>s>>t;
    T sn,sp,tn,tp;
    build(s,sn,sp);
    build(t,tn,tp);
    int a=0,b=0; // pierwsze wolne pozycje po najwczesniejszym ulozeniu
    vector<array<int,3>> st={{(int)s.size(),(int)t.size(),-1}};
    while(true){
        auto x=st.back();
        int c=0;
        while(c<4 && (sn[a][c]>=x[0] || tn[b][c]>=x[1])) c++;
        if(c<4){ st.pb({sp[x[0]][c],tp[x[1]][c],c}); continue; }
        if(x[2]<0) break;
        ans+=A[x[2]];
        a=sn[a][x[2]]+1;
        b=tn[b][x[2]]+1;
        st.pop_back();
    }
    cout<<ans<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
