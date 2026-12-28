// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech S[i] to liczba instrukcji na glebokosci wiekszej niz i (korzen ma glebokosc 1). Po i krokach mozemy miec
//    wykonane najwyzej wszystko do glebokosci i, wiec czas >= i + ceil(S[i]/k) dla kazdego i.
// 2. Wykonujac najpierw instrukcje z najwyzszymi poddrzewami, osiagamy maksimum z tych ograniczen.
// 3. i + ceil(S[i]/k) = ceil((k*i+S[i])/k), wiec szukamy maksimum prostych k*i+S[i]. Daje je otoczka wypukla,
//    a najlepsze i rosnie razem z k.
// 4. Odpowiedzi liczymy z gory dla wszystkich k.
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

const int N=1000005;
int q_[N],d[N],S[N],st[N],ans[N];

void solve(){
    int n=rd(),q=rd(),D=1;
    for(int i=0;i<q;i++) q_[i]=rd();
    d[1]=1, S[0]=1;
    for(int i=2;i<=n;i++) d[i]=d[rd()]+1, S[d[i]-1]++, D=max(D,d[i]);
    for(int i=D-1;i>=0;i--) S[i]+=S[i+1];
    // gorna otoczka punktow (i,S[i])
    int m=0;
    for(int i=0;i<=D;i++){
        while(m>1 && (ll)(S[st[m-1]]-S[st[m-2]])*(i-st[m-1])<=(ll)(S[i]-S[st[m-1]])*(st[m-1]-st[m-2])) m--;
        st[m++]=i;
    }
    for(int k=1,p=0;k<N;k++){
        auto val=[&](int i){ return (ll)k*st[i]+S[st[i]]; };
        while(p+1<m && val(p+1)>=val(p)) p++;
        ans[k]=(val(p)+k-1)/k;
    }
    for(int i=0;i<q;i++) cout<<ans[q_[i]]<<(i+1<q ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
