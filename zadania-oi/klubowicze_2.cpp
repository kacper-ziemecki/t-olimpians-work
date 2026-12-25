// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla kazdego pytania i odpowiedzi: jesli ktos przy stole ma taki poglad, to musi on wystapic
//    w obu zespolach. Zbior pogladow osoby zapisujemy jako maske: bity x oraz bity ~x.
// 2. Fragment stolu jest "pelny", gdy OR jego masek jest rowny OR-owi wszystkich masek.
//    Szukamy podzialow, w ktorych obie czesci sa pelne.
// 3. Stol rozwijamy do ciagu dlugosci 2m. Niech R(i) to najmniejszy koniec pelnego fragmentu od i.
//    R jest niemalejace, wiec liczymy je dwoma wskaznikami (OR okna: dwa stosy).
// 4. Dla poczatku i dobre ciecia j to te, dla ktorych R(i) <= j oraz R(j) <= i+m. Drugi warunek
//    daje najwieksze j, tez niemalejace. Kazdy podzial liczymy dwa razy.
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
typedef unsigned long long ull;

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
    vector<ull> v(2*m+1),suf(2*m+1); // suf[i] = OR od i do konca lewego stosu
    ull full=0;
    for(int i=0;i<m;i++){
        ull x=rd();
        v[i]=v[i+m]=x|((~x&((1ULL<<n)-1))<<n);
        full|=v[i];
    }
    vector<int> r(2*m+1,INT_MAX);
    ull agg=0; // OR prawego stosu
    for(int s=0,e=0,mid=0;s<2*m;s++){
        while(e<2*m && ((s<mid ? suf[s] : 0)|agg)!=full) agg|=v[e++];
        r[s]=((s<mid ? suf[s] : 0)|agg)==full ? e : INT_MAX;
        if(s>=mid){ // lewy stos pusty: przekladamy
            suf[e]=0;
            for(int i=e-1;i>=s;i--) suf[i]=suf[i+1]|v[i];
            mid=e;
            agg=0;
        }
    }
    ll ans=0;
    for(int i=0,j=0;i<m;i++){
        while(r[j+1]<=i+m) j++;
        ans+=max(0,j-r[i]+1);
    }
    cout<<ans/2<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
