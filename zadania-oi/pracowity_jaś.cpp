// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przejscie do poprzedniej permutacji: zamiana elementu przed najdluzszym rosnacym sufiksem (dlugosci L) z elementem
//    sufiksu i odwrocenie sufiksu. Minimalna liczba zamian to 1+floor(L/2).
// 2. S[m] - liczba zamian od najwiekszej do najmniejszej permutacji m elementow: pierwszy element przyjmuje m wartosci,
//    wiec S[m]=m*S[m-1]+(m-1)*(1+floor((m-1)/2)).
// 3. Dla pozycji i, za ktora jest m elementow, w tym c mniejszych od p_i: po ustawieniu sufiksu rosnaco element na pozycji i
//    zmieni sie jeszcze c razy, za kazdym razem koszt to 1+floor(m/2)+S[m]. Wynik to suma po i.
// 4. Liczbe mniejszych elementow na prawo daje drzewo Fenwicka.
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

typedef long long ll;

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

const int MOD=1e9+7,N=1000005;
int p[N],t[N];

void solve(){
    int n=rd();
    for(int i=0;i<n;i++) p[i]=rd();
    ll res=0,S=0;
    for(int m=0;m<n;m++){  // m - liczba elementow za aktualna pozycja
        if(m) S=(S*m+(m-1)*(1LL+(m-1)/2))%MOD;
        int x=p[n-1-m],c=0;
        for(int i=x;i;i-=i&-i) c+=t[i];
        for(int i=x;i<=n;i+=i&-i) t[i]++;
        res=(res+c*((S+1+m/2)%MOD))%MOD;
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
