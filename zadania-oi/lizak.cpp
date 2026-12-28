// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Z fragmentu o wartosci k>2 zawsze dostaniemy fragment o wartosci k-2: odrzucamy skrajne T, a gdy na obu
//    koncach sa W, odrzucamy oba.
// 2. Wystarczy wiec znac najwiekszy fragment parzysty i najwiekszy nieparzysty.
// 3. Jeden z nich to caly lizak. Drugi powstaje przez odciecie poczatku do pierwszego W wlacznie
//    albo konca od ostatniego W wlacznie (wybieramy wiekszy).
// 4. Przed pytaniami wypelniamy tablice odpowiedzi dla wszystkich k.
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

const int K=2000005;
int L[K],R[K];
char s[1000005];

void solve(){
    int n,m;
    cin>>n>>m;
    for(int i=1;i<=n;i++) cin>>s[i];
    // wypelnia odpowiedzi dla k, k-2, k-4, ..., zaczynajac od fragmentu [l,r]
    auto fill=[&](int l,int r){
        int k=0;
        for(int i=l;i<=r;i++) k+=s[i]=='T' ? 2 : 1;
        for(;k>0;k-=2){
            L[k]=l;
            R[k]=r;
            if(s[l]=='T') l++;
            else if(s[r]=='T') r--;
            else l++, r--;
        }
    };
    fill(1,n);
    int a=1,b=n;
    while(a<=n && s[a]=='T') a++;
    while(b>=1 && s[b]=='T') b--;
    if(a<=n){
        // oba skrajne odciecia konczace sie na W; dluzsze z T po bokach ma wieksza wartosc
        if(a-1<=n-b) fill(a+1,n);
        else fill(1,b-1);
    }
    while(m--){
        int k;
        cin>>k;
        if(L[k]) cout<<L[k]<<' '<<R[k]<<'\n';
        else cout<<"NIE\n";
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
